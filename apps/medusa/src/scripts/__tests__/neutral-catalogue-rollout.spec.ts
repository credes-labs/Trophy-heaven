import { access } from "node:fs/promises"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { importCatalogImages } from "../../lib/catalog-images"
import { applyCatalogUpdates } from "../catalog-updates"

jest.mock("node:fs/promises", () => ({
  ...jest.requireActual("node:fs/promises"),
  access: jest.fn().mockResolvedValue(undefined),
}))
jest.mock("../../lib/catalog-images", () => ({ importCatalogImages: jest.fn() }))

const priorUpdate = "2026-11-25-wooden-price-list"
const photoUpdate = "2026-12-22-neutral-catalogue-photos"
const importImages = jest.mocked(importCatalogImages)

function containerWithStore(updates: string[] = [priorUpdate]) {
  const store = { id: "store", metadata: { catalog_updates: updates, preserve: true } }
  const updateStores = jest.fn(async (_id: string, changes: { metadata: typeof store.metadata }) => {
    store.metadata = changes.metadata
  })
  const container = {
    resolve(key: string) {
      if (key === Modules.STORE) return { listStores: async () => [store], updateStores }
      if (key === ContainerRegistrationKeys.LOGGER) return { info: jest.fn() }
      throw new Error(`Unexpected dependency: ${key}`)
    },
  } as unknown as MedusaContainer
  return { container, store, updateStores }
}

describe("production neutral catalogue rollout", () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    importImages.mockReset()
    process.env = {
      ...originalEnv,
      MEDUSA_BACKEND_URL: "https://api.trophyheaven.com",
      ALLOW_LOCAL_FILE_STORAGE: "true",
      S3_ENDPOINT: "",
    }
  })
  afterEach(() => { process.env = originalEnv })

  it("previews, applies and verifies before recording the update once", async () => {
    importImages
      .mockResolvedValueOnce({ products: 1, files: 3, failed: [] })
      .mockResolvedValueOnce({ products: 1, files: 3, failed: [] })
      .mockResolvedValueOnce({ products: 0, files: 0, failed: [] })
    const { container, store, updateStores } = containerWithStore()

    await applyCatalogUpdates(container)
    await applyCatalogUpdates(container)

    expect(jest.mocked(access)).toHaveBeenCalled()
    expect(importImages.mock.calls.map(([, options]) => options?.dryRun)).toEqual([true, false, true])
    expect(updateStores).toHaveBeenCalledTimes(1)
    expect(store.metadata).toEqual({ preserve: true, catalog_updates: [priorUpdate, photoUpdate] })
  })

  it("never applies or records an update after a failed preview", async () => {
    importImages.mockResolvedValueOnce({ products: 1, files: 3, failed: ["missing-photo"] })
    const { container, updateStores } = containerWithStore()

    await expect(applyCatalogUpdates(container)).rejects.toThrow("missing-photo")
    expect(importImages.mock.calls.map(([, options]) => options?.dryRun)).toEqual([true])
    expect(updateStores).not.toHaveBeenCalled()
  })

  it("leaves a partially applied refresh eligible for a retry", async () => {
    importImages
      .mockResolvedValueOnce({ products: 2, files: 4, failed: [] })
      .mockResolvedValueOnce({ products: 1, files: 3, failed: [] })
      .mockResolvedValueOnce({ products: 1, files: 1, failed: [] })
    const { container, updateStores } = containerWithStore()

    await expect(applyCatalogUpdates(container)).rejects.toThrow("1")
    expect(updateStores).not.toHaveBeenCalled()
  })

  it("does not write photos if there are no eligible legacy images", async () => {
    importImages.mockResolvedValueOnce({ products: 0, files: 0, failed: [] })
    const { container, store } = containerWithStore()

    await applyCatalogUpdates(container)
    expect(importImages.mock.calls.map(([, options]) => options?.dryRun)).toEqual([true])
    expect(store.metadata.catalog_updates).toContain(photoUpdate)
  })

  it.each([
    ["MEDUSA_BACKEND_URL", "https://preview.example.com"],
    ["ALLOW_LOCAL_FILE_STORAGE", "false"],
    ["S3_ENDPOINT", "https://objects.example.com"],
  ])("skips the automatic rollout when %s is %s", async (key, value) => {
    process.env[key] = value
    const { container, updateStores } = containerWithStore()

    await applyCatalogUpdates(container)
    expect(importImages).not.toHaveBeenCalled()
    expect(updateStores).not.toHaveBeenCalled()
  })
})
