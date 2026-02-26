// hooks/api/ecommerce/index.ts

export {
  useGetProducts,
  useGetProductDetail,
  useUpdateProductBools,
  useUpdateProductVariants,
  useBulkInsertProducts,
  productQueryKeys as ecommerceQueryKeys,
  productQueryKeys,
} from "./queries";

export type {
  TProduct,
  TProductListResponse as TProductsResponse,
  TProductUI,
} from "./types";
