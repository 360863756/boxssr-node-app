import { ROUTER_MAP } from 'config';
import { RENDER_PRODUCT_INTERFACE, renderProductInterface } from 'service/render/product';
import { RENDER_INTERFACE, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, pageParams, renderSiteInterface  } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';
import { NotFoundError } from 'routing-controllers';
import {isObject} from 'lodash';
import { logger } from '@vendor/logger';
import mock from 'config/mock';

export const PRODUCT_INTERFACE = 'productInterface';

export interface productInterface {
    productRender(id?: number, variationID?: number): Promise<string>;
    productPreview(config: pageParams): Promise<string>;
    combinationProductRender(combinationID?: number, productID?: number): Promise<string>;
    combinationProductPreview(config: pageParams): Promise<string>;
}

@Service(PRODUCT_INTERFACE)
export class Product implements productInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_PRODUCT_INTERFACE) private readonly product: renderProductInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async productRender(id?: number, variationID?: number): Promise<string> {
        if (!id && !variationID) {
            throw new NotFoundError();
        }

        const [
            product
        ] = await Promise.all([
            this.product.getProduct(id, variationID)
        ]);

        const recommendProduct = await this.product.getRecommendProduct(product?.ProductInfo?.ID, product?.ProductInfo?.CategoryID);

        const [ pageConfig, globalConfig, headerConfig, footerConfig ] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.PRODUCT),
            this.site.getGlobalConfig(),
            this.site.getHeaderConfig(),
            this.site.getFooterConfig()
        ]);

        const [
            isCanBuy,
            siteID,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            fullDomain,
            seoInfo,
            language,
            isMultiCurrency,
            isMultiLanguage
        ] = await Promise.all([
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getLandingCouponEnabled(),
            this.site.getLandingCouponTime(),
            this.site.getCommentEnabled(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage(),
            this.site.isMultiCurrency(),
            this.site.isMultiLanguage()
        ]);

        const supportLanguage = await this.site.getSupportLanguage();
        const currencyRate = await this.site.getSiteCurrency();
        const userInfo = await this.user.getUserInfo();

        const coupon = await this.site.getCoupon();
        const comments = await this.product.getComments({
            unique_id: product?.ProductInfo?.UniqueID,
            variation_id: product?.ProductInfo?.VaritionID,
            page: 1,
            per_page: 6
        });

        const data = {
            pageConfig,
            siteID,
            language,
            currentLanguage: language,
            comments,
            globalConfig,
            isCanBuy,
            headerConfig,
            footerConfig,
            coupon,
            product: isObject(product) ? product : false,
            landingCouponEnabled,
            landingCouponTime,
            isMultiCurrency,
            isMultiLanguage,
            commentEnabled,
            currencyRate,
            seoInfo,
            fullDomain,
            userInfo,
            recommendProduct,
            supportLanguage
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.PRODUCT);
        const preRenderCode = this.templateRender.preRender(customCode, {});
        return this.templateRender.render(ROUTER_MAP.PRODUCT, data, preRenderCode);
    }

    async productPreview(config: pageParams): Promise<string> {

        const [
            isCanBuy,
            siteID,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            fullDomain,
            seoInfo,
            language
        ] = await Promise.all([
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getLandingCouponEnabled(),
            this.site.getLandingCouponTime(),
            this.site.getCommentEnabled(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage()
        ]);

        const currencyRate = await this.site.getSiteCurrency();

        const { product, recommendProduct } = mock;
        const coupon = await this.site.getCoupon();

        const userInfo = await this.user.getUserInfo();

        const comments = await this.product.getComments({
            unique_id: product?.ProductInfo?.UniqueID,
            variation_id: product?.ProductInfo?.VaritionID,
            page: 1,
            per_page: 6
        });

        const { globalConfig, pageConfig, headerConfig, footerConfig } = config;

        const data = {
            pageConfig,
            siteID,
            language,
            comments,
            globalConfig,
            isCanBuy,
            headerConfig,
            footerConfig,
            coupon,
            product,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            currencyRate,
            seoInfo,
            fullDomain,
            userInfo,
            currentLanguage: language,
            recommendProduct,
        };

        return this.templateRender.render(ROUTER_MAP.PRODUCT, data);
    }

    async combinationProductRender(combinationID?: number, productID?: number): Promise<string> {
        if (!combinationID && !productID) {
            throw new NotFoundError();
        }

        const [ pageConfig, globalConfig, headerConfig, footerConfig ] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.COMBINATION),
            this.site.getGlobalConfig(),
            this.site.getHeaderConfig(),
            this.site.getFooterConfig()
        ]);

        const [
            isCanBuy,
            siteID,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            fullDomain,
            seoInfo,
            isMultiCurrency,
            isMultiLanguage
        ] = await Promise.all([
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getLandingCouponEnabled(),
            this.site.getLandingCouponTime(),
            this.site.getCommentEnabled(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.isMultiCurrency(),
            this.site.isMultiLanguage()
        ]);

        const currentLanguage = this.site.getCurrentLanguage();
        const coupon = await this.site.getCoupon();
        const currencyRate = await this.site.getSiteCurrency();
        const combination = await this.product.getCombination(combinationID, productID);
        const { ProductInfo, Variations, VariationRows, Combination } = combination;

        const comments = await this.product.getComments({
            unique_id: ProductInfo?.UniqueID,
            variation_id: ProductInfo?.VaritionID,
            page: 1,
            per_page: 6
        });

        const globalSave = await this.site.getGlobalSave();
        const userInfo = await this.user.getUserInfo();
        const supportLanguage = await this.site.getSupportLanguage();
        logger.info(JSON.stringify(combination));

        const data = {
            pageConfig,
            siteID,
            currentLanguage,
            comments,
            combination: Combination,
            globalConfig,
            isCanBuy,
            coupon,
            product: isObject(combination) ? {
                ProductInfo,
                Variations,
                VariationRows
            } : false,
            headerConfig,
            footerConfig,
            globalSave,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            currencyRate,
            seoInfo,
            fullDomain,
            isMultiCurrency,
            isMultiLanguage,
            userInfo,
            supportLanguage
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.COMBINATION);
        const preRenderCode = this.templateRender.preRender(customCode, {});
        return this.templateRender.render(ROUTER_MAP.COMBINATION, data, preRenderCode);
    }

    async combinationProductPreview(config: pageParams): Promise<string> {
        const { globalConfig, pageConfig, headerConfig, footerConfig } = config;

        const [
            isCanBuy,
            siteID,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            fullDomain,
            seoInfo,
        ] = await Promise.all([
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getLandingCouponEnabled(),
            this.site.getLandingCouponTime(),
            this.site.getCommentEnabled(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
        ]);

        const coupon = await this.site.getCoupon();
        const currentLanguage = this.site.getCurrentLanguage();
        const currencyRate = await this.site.getSiteCurrency();
        const {combination} = mock;
        const { ProductInfo, Variations, VariationRows, Combination } = combination;

        const comments = await this.product.getComments({
            unique_id: ProductInfo?.UniqueID,
            variation_id: ProductInfo?.VaritionID,
            page: 1,
            per_page: 6
        });

        const globalSave = await this.site.getGlobalSave();
        const userInfo = await this.user.getUserInfo();

        const data = {
            pageConfig,
            siteID,
            currentLanguage,
            comments,
            combination: Combination,
            globalConfig,
            isCanBuy,
            coupon,
            product: {
                ProductInfo,
                Variations,
                VariationRows
            },
            headerConfig,
            footerConfig,
            globalSave,
            landingCouponEnabled,
            landingCouponTime,
            commentEnabled,
            currencyRate,
            seoInfo,
            fullDomain,
            userInfo
        };
        return this.templateRender.render(ROUTER_MAP.COMBINATION, data);
    }
}
