import { describe, expect, it } from "vitest";
import {
  normalizeCustomer,
  normalizeOrderDetail,
  normalizeOrdersPageResponse,
} from "./normalize";

describe("normalizeOrdersPageResponse", () => {
  it("handles the newer paginated shape", () => {
    const result = normalizeOrdersPageResponse({
      data: [{ id: "o1", status: "pending", total: 10.5 }],
      page: 2,
      perPage: 10,
      total: 47,
      totalPages: 5,
    });

    expect(result.orders).toHaveLength(1);
    expect(result.page).toBe(2);
    expect(result.total).toBe(47);
  });

  it("handles the legacy paginated shape", () => {
    const result = normalizeOrdersPageResponse({
      items: [{ id: "o2", status: "shipped", total: 20 }],
      meta: {
        currentPage: 4,
        pageSize: 10,
        totalItems: 47,
        totalPages: 5,
      },
    });

    expect(result.orders[0]?.id).toBe("o2");
    expect(result.page).toBe(4);
    expect(result.perPage).toBe(10);
  });

  it("returns an empty page for unexpected shapes", () => {
    const result = normalizeOrdersPageResponse(null);
    expect(result.orders).toEqual([]);
    expect(result.total).toBe(0);
  });
});

describe("normalizeCustomer", () => {
  it("uses name when present", () => {
    expect(normalizeCustomer({ id: "c1", name: "Aroha Ngata" }).name).toBe(
      "Aroha Ngata",
    );
  });

  it("builds name from first and last name", () => {
    expect(
      normalizeCustomer({ id: "c2", firstName: "Liam", lastName: "Chen" }).name,
    ).toBe("Liam Chen");
  });

  it("handles missing email", () => {
    expect(
      normalizeCustomer({ id: "c4", firstName: "Marco", lastName: "Silva" })
        .email,
    ).toBeNull();
  });
});

describe("normalizeOrderDetail", () => {
  it("flags stale orders missing total", () => {
    const result = normalizeOrderDetail({
      id: "o1",
      customerId: "c1",
      status: "pending",
      createdAt: "2024-01-01T00:00:00.000Z",
    });

    expect(result.total).toBeNull();
    expect(result.isStale).toBe(true);
  });
});
