import { Service } from 'typedi';
import { logger } from '@vendor/logger';
import { request } from './baseRequest';

export const REPO_HTTP_PRODUCT_INTERFACE = 'repoOrderHttpInterface';
interface AttributeValue {
    ID?: string;
    Value?: string;
    ProductUniqueID?: number;
    VariationAttributeID?: number;
    Position?: number;
}

export interface Category {
    ID?: number;
    Name?: string;
    Code?: string;
    GoogleProductCategory?: string;
    SizeGuideURL?: string;
    Hidden?: boolean;
    TopicURL?: string;
    CategoryID?: number;
    PID?: number;
}

interface MediaBox {
    Value?: string;
    Files?: File[];
}

interface DiscountInfo {
    Count?: number;
    Discount?: number;
}

interface SKUProperty {
    SKU?: string;
    Count?: number;
}

interface Product {
    ProductType?: string;
    PostType?: string;
    ParentID?: number;
    UniqueID?: number;
    VariationAttributeValues?: AttributeValue[];
    AttrName?: string;
    PublishReady?: boolean;
    Position?: number;
    Name?: string;
    SeoTitle?: string;
    SeoTitleSyncSwitch?: boolean;
    SeoDescription?: string;
    SeoKeywords?: string;
    NameWithSlug?: string;
    Code?: string;
    CategoryID?: number;
    Category?: Category;
    MainImage?: MediaBox;
    MainVideo?: MediaBox;
    Images?: MediaBox;
    Sold?: number;
    Price?: number;
    OriginalPrice?: number;
    SavePrice?: number;
    SavePercent?: string;
    Description?: string;
    EnableBundlePrice?: boolean;
    DiscountInfos?: DiscountInfo[];
    GivingType?: number;
    SDSID?: string;
    SPU?: string;
    SKUProperties?: SKUProperty[];
    Weight?: number;
    VaritionID?: number;
    AntiPenetrationGroupID?: number;
    SubTitle?: string;
    MarketingStatus?: boolean;
    MarketingCountDown?: number;
    MarketingWriting?: string;
    Inventory?: number;
    InListing?: boolean;
    ID?: number;
    URL?: string;
}

interface AttributeValueWeb {
    Value?: string;
    Image?: string;
    MainColor?: string;
    SecondColor?: string;
    Valid?: boolean;
    Product?: Product;
}

interface AttributeWeb {
    AttributeID?: number;
    Name?: string;
    DisplayType?: string;
    Values?: AttributeValueWeb[];
}

interface ProductWithAttributeWeb {
    UniqueID?: number
    VaritionID?: number
    ID?: number
    CategoryID?: number
}

export interface landingPageProductInterface {
    ProductInfo?: ProductWithAttributeWeb
    VariationRows?: any
    Variations?: any
}


export type  categoryInterface = Category[]

export interface categoryProductInterface {
    Total?: number;
    Category?: Category;
    Products?: ProductWithAttributeWeb[];
}

export interface searchProductInterface {
    Product?: Product;
    AvgCommentStar?: number;
    CommentNum?: number;
    VariationWebAttr?: AttributeWeb[];
    Variations?: Product[];
}
export interface Pagination {
    Page: number;
    PageSize: number;
}

export interface landingPageProductQuery {
    ProductID?: number,
    VaritionID?: number
}

export interface searchProductQuery {
    Pagination: Pagination;
    Keyword: string;
    SortBy: string;
}

export interface categoryProductQuery {
    CategoryID: number | 'all';
    Pagination: Pagination;
    SortBy: string;
}

export interface commentQuery {
    variation_id?: number
    unique_id?: number
    page?: number
    per_page?: number
}

interface combinationSimpleProduct {
    unique_id: number
    spu: string
    name: string
}

export interface combinationInterface extends landingPageProductInterface {
    Combination?: {
        id: number
        language_code: string
        name: string
        slug: string
        variant_name: string
        products: combinationSimpleProduct[]
    }
}

export interface recommendProductQuery {
    product_id: number
    category_id: number
}

export interface repoProductInterface {
    // 获取落地页产品信息
    getLandingPageProduct(query: landingPageProductQuery): Promise<landingPageProductInterface>
    // 获取组合信息
    getCombination(combinationID: number, productID: number): Promise<combinationInterface>;
    // 获取类目列表
    getCategories(): Promise<categoryInterface>;
    // 获取类目以及改类目下产品
    getCategoryProducts(query: categoryProductQuery): Promise<categoryProductInterface>;
    // 搜索产品
    searchProducts(query: searchProductQuery): Promise<searchProductInterface>;
    getComments(query: commentQuery): Promise<any>
    getRecommendProduct(query: recommendProductQuery): Promise<any>;
}

@Service(REPO_HTTP_PRODUCT_INTERFACE)
class repo implements repoProductInterface{

    async getRecommendProduct(query: recommendProductQuery): Promise<any> {
        try {
            const res = await request<any>({
                url: '/api/category_product',
                method: 'GET',
                params: query
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取推荐商品失败!!${e}`);
            return {};
        }
    }

    async getLandingPageProduct(query: landingPageProductQuery): Promise<landingPageProductInterface> {
        try {
            const res = await request<any>({
                url: '/api/get_product',
                method: 'GET',
                params: query
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取商品失败!!${e}`);
            return {};
        }
    }


    async getCombination(combinationID: number, productID: number): Promise<combinationInterface> {
        try {
            const res = await request<any>({
                url: '/api/combination',
                method: 'GET',
                params: {
                    combination_id: combinationID,
                    product_id: productID
                }
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取组合信息失败!!${e}`);
            return {};
        }
    }

    async getComments(query: commentQuery): Promise<any> {
        try {
            const res = await request<any>({
                url: '/api/get_comment',
                method: 'GET',
                params: query
            });

            return res.data;
        } catch (e) {
            logger.error(`获取评论失败!!${e}`);
            return {};
        }
    }


    async getCategories(): Promise<categoryInterface> {
        
        try {
            const res = await request<any>({
                url: '/api/category_list',
                method: 'GET'
            });

            return res.data;
        } catch (e) {
            logger.error(`获取分类失败!!${e}`);
            return [];
        }
    }


    async getCategoryProducts(query: categoryProductQuery): Promise<categoryProductInterface> {
        const { CategoryID, ...restQuery } = query;
        try {
            const res = await request<any>({
                url: `/api/categories/${CategoryID}/products`,
                method: 'GET',
                params: restQuery
            });

            return res.data;
        } catch (e) {
            logger.error(`获取商品失败!!${e}`);
            return {};
        } 
    }

    async searchProducts(query: searchProductQuery): Promise<searchProductInterface> {
        const params = {
            q: query.Keyword,
            page: query.Pagination.Page,
            per_page: query.Pagination.PageSize
        };
        try {
            const res = await request<any>({
                url: '/api/search_products',
                method: 'GET',
                params
            });

            return res.data;
        } catch (e) {
            logger.error(`获取商品失败!!${e}`);
            return {};
        } 
    }

}