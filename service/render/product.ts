import cache from '@vendor/cache';
import { X_BIZCTX_DOMAIN } from 'config';
import { 
    REPO_HTTP_PRODUCT_INTERFACE ,
    Pagination,    
    Category,
    categoryProductInterface,  
    repoProductInterface, 
    searchProductInterface,
    landingPageProductInterface,
    commentQuery,
    combinationInterface
} from 'infrastructure/http/productRepo';
import Container, { Inject, Service } from 'typedi';

export const RENDER_PRODUCT_INTERFACE = 'renderProductInterface';

export interface renderProductInterface {
    searchProducts(Keyword?: string, Page?: Pagination, SortBy?: string): Promise<searchProductInterface>;
    getCategoryProducts(CategoryID: number | 'all', Page?: Pagination, SortBy?: string): Promise<categoryProductInterface>;
    getCategories(): Promise<Category[]>;
    getProduct(id?: number, variationID?: number): Promise<landingPageProductInterface>;
    getRecommendProduct(productID?: number, categoryID?: number): Promise<landingPageProductInterface[]>;
    getCombination(combinationID?: number, productID?: number): Promise<combinationInterface>
    // 获取第一个启用的优惠券
    getComments(query: commentQuery): Promise<any>;
}

export const SortByMap = {
    MANUAL: 'manual', // 热门
    PRICE_ASC: 'price_asc', // 价格升序
    PRICE_DESC: 'price_desc', // 价格降序
    NEW: 'new' // 最新
};

@Service(RENDER_PRODUCT_INTERFACE)
export class RenderProduct implements renderProductInterface {
  
    @Inject(REPO_HTTP_PRODUCT_INTERFACE) private readonly productRepo: repoProductInterface;

    async getRecommendProduct(productID: number, categoryID: number) {
        const query = {
            product_id: productID,
            category_id: categoryID
        };

        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}${query.product_id}${query.category_id}_landing_recommend_product`;

        let products;
        if (cache.get(cacheKey)) {
            products = cache.get(cacheKey) ?? {};
        } else {
            products = await this.productRepo.getRecommendProduct(query);
            cache.set(cacheKey, products, 10);
        }

        return products;
    }

    async getComments(query: commentQuery): Promise<any> {
        query = {
            variation_id: query.variation_id ?? 0,
            unique_id: query.unique_id ?? 0,
            page: query.page ?? 1,
            per_page: query.per_page ?? 200
        };
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}${query.unique_id}${query.page}${query.per_page}_landing_comments`;
        
        let comments;
        if (cache.get(cacheKey)) {
            comments = cache.get(cacheKey) ?? {};
        } else {
            comments = await this.productRepo.getComments(query);
            cache.set(cacheKey, comments, 10);
        }

        return comments;
    }

    async getCombination(combinationID: number, productID: number): Promise<any> {
        const combination = await this.productRepo.getCombination(combinationID, productID);
        
        return combination;
    }

    async searchProducts(Keyword?: string, Page?: Pagination, SortBy?: string): Promise<searchProductInterface> {
        const query = {
            Keyword: Keyword ?? '',
            Pagination: Page ?? {
                Page: 1,
                PageSize: 12
            },
            SortBy: SortBy ?? 'manual'
        };

        const products = await this.productRepo.searchProducts(query);
        return products;
    }

    async getCategoryProducts(CategoryID: number | 'all', Page?: Pagination, SortBy?: string): Promise<categoryProductInterface> {
        const query = {
            CategoryID,
            Pagination: Page ?? {
                Page: 1,
                PageSize: 20
            },
            SortBy: SortBy ?? 'manual'
        };
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}${CategoryID}${query.Pagination.Page}${query.Pagination.PageSize}${query.SortBy}_category_products`;

        let products: categoryProductInterface;
        if (cache.get(cacheKey)) {
            products = cache.get(cacheKey) ?? {
                Total: 0,
                Category: {},
                Products: []
            };
        } else {
            products = await this.productRepo.getCategoryProducts(query);
            cache.set(cacheKey, products, 2);
        }

        return products;
    }


    async getCategories(): Promise<Category[]> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_categories`;

        let categories: Category[];
        if (cache.get(cacheKey)) {
            categories = cache.get<Category[]>(cacheKey) ?? [];
        } else {
            const categoriesRes = await this.productRepo.getCategories();
            if (categoriesRes) {
                categories = categoriesRes;
            } else {
                categories = [];
            }

            cache.set(cacheKey, categories, 10);
        }

        return categories;
    }

    async getProduct(id?: number, variationID?: number): Promise<landingPageProductInterface> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_${id ?? 0}_${variationID ?? 0}_loading_product`;

        let product;
        if (cache.get(cacheKey)) {
            product = cache.get<landingPageProductInterface>(cacheKey);
        } else {
            product = await this.productRepo.getLandingPageProduct({
                ProductID: id,
                VaritionID: variationID
            });

            cache.set(cacheKey, product, 2);
        }

        return product ?? {};
    }

}