import { ROUTER_MAP } from 'config';
import { RENDER_PRODUCT_INTERFACE, renderProductInterface } from 'service/render/product';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const SEARCH_INTERFACE = 'searchInterface';

export interface searchInterface {
    render(Keyword?: string): Promise<string>;
}

@Service(SEARCH_INTERFACE)
export class Search implements searchInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;
  
    @Inject(RENDER_PRODUCT_INTERFACE) private readonly product: renderProductInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async render(Keyword: string): Promise<string> {

        const [headerConfig, footerConfig, globalConfig] = await Promise.all([
            this.site.getHeaderConfig(),
            this.site.getFooterConfig(),
            this.site.getGlobalConfig()
        ]);
      
        const [
            isCanBuy,
            siteID,
            fullDomain,
            seoInfo,
            lang
        ] = await Promise.all([
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage()
        ]);

        const currencyRate = await this.site.getSiteCurrency();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
        const userInfo = await this.user.getUserInfo();

        const searchProduct = await this.product.searchProducts(Keyword, {
            Page: 1,
            PageSize: 12
        });
      
        const data: renderDataInterface = {
            headerConfig,
            footerConfig, 
            globalConfig,
            searchProduct,
            currencyRate,
            fullDomain,
            seoInfo,
            isCanBuy,
            lang,
            currentLanguage: lang,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            siteID,
            userInfo,
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.SEARCH);
        const preRenderCode = this.templateRender.preRender(customCode, {});
        return this.templateRender.render(ROUTER_MAP.SEARCH, data, preRenderCode);
    }
}
