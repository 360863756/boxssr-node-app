import { ROUTER_MAP } from 'config';
import { RENDER_SITE_INTERFACE, pageParams, renderSiteInterface } from 'service/render/site';
import { RENDER_PRODUCT_INTERFACE, renderProductInterface } from 'service/render/product';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const CATEGORY_INTERFACE = 'categoryInterface';

export interface categoryInterface {
    render(id?: string): Promise<string>
    preview(id?: string, config?: pageParams): Promise<string>;
}

@Service(CATEGORY_INTERFACE)
export class Category implements categoryInterface {

    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;
  
    @Inject(RENDER_PRODUCT_INTERFACE) private readonly product: renderProductInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async render(id: string): Promise<string> {
      
        let categoryId: 'all' | number = 'all';
      
        if (!['all', '0'].includes(id)) {
            categoryId = Number(id); 
        } 
      
        const [headerConfig, footerConfig, pageConfig, globalConfig] = await Promise.all([
            this.site.getHeaderConfig(),
            this.site.getFooterConfig(),
            this.site.getPageConfig(ROUTER_MAP.CATEGORY),
            this.site.getGlobalConfig()
        ]);

        const [ 
            isIE,
            isCanBuy, 
            siteID, 
            fullDomain, 
            seoInfo, 
            lang
        ] = await Promise.all([
            this.site.isIE(),
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage()
        ]);
      
        const userInfo = await this.user.getUserInfo();
        const categoryProducts = await this.product.getCategoryProducts(categoryId);
        const categories = await this.product.getCategories();
        const currencyRate = await this.site.getSiteCurrency();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CATEGORY);
        const preRenderCode = this.templateRender.preRender(customCode, {});

        const data: renderDataInterface = {
            pageConfig,
            headerConfig,
            footerConfig,
            isIE, 
            siteID,
            lang,
            currentLanguage: lang,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            globalConfig,
            isCanBuy,
            categories,
            categoryProducts,
            currencyRate,
            seoInfo,
            userInfo,
            fullDomain,
        };
      
        return this.templateRender.render(ROUTER_MAP.CATEGORY, data, preRenderCode);
      
    }

    async  preview(id: string, config: pageParams): Promise<string> {

        let categoryId: 'all' | number = 'all';
      
        if (!['all', '0'].includes(id)) {
            categoryId = Number(id); 
        } 

        const { pageConfig, globalConfig, headerConfig, footerConfig } = config;

        const [ 
            isIE,
            isCanBuy, 
            siteID, 
            fullDomain, 
            seoInfo, 
            lang
        ] = await Promise.all([
            this.site.isIE(),
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage()
        ]);

        const userInfo = await this.user.getUserInfo();
        const categoryProducts = await this.product.getCategoryProducts(categoryId);
        const categories = await this.product.getCategories();
        const currencyRate = await this.site.getSiteCurrency();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
      
   
        const data: renderDataInterface = {
            pageConfig,
            headerConfig,
            footerConfig,
            isIE, 
            siteID,
            lang,
            currentLanguage: lang,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            globalConfig,
            isCanBuy,
            categories,
            categoryProducts,
            currencyRate,
            seoInfo,
            fullDomain,
            userInfo: typeof userInfo === 'object' ? userInfo : false,
        };
      
        return this.templateRender.render(ROUTER_MAP.CATEGORY, data);
      
    }

}
