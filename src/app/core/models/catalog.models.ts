// One node of the services tree returned by GET /api/CategoryService/GetCatalogNodes
export interface CatalogNode {
  id: number;
  name: string;
  description?: string | null;
  nodeType: number;            // 1 = category, 2 = service
  isActive: boolean;
  parentId: number | null;
  price?: number | null;       // services only
  currency?: string | null;    // the currency of the logged-in user's country, e.g. "ج.م"
  iconUrl: string | null;
  children?: CatalogNode[];    // categories only
}

// Body of POST /api/Review/AddReview
export interface ReviewRequest {
  reviewType: 1 | 2;           // 1 = branch (location), 2 = service
  locationId: number | null;
  serviceId: number | null;
  rate: number;                // 0.5 to 5, in steps of 0.5
  customerName: string;
  companyName: string;
  comment: string;
}
