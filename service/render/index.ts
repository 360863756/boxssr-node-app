import path from 'path';
import Container, { Inject, Service } from 'typedi';
import { TEMPLATE_INTERFACE, routerInterface, templateInterface, templateEntity } from 'infrastructure/http/templateRepo';
import cache from '@vendor/cache';
import { compile, defaults } from 'art-template';
import { X_BIZCTX_LAYOUT, TEMPLATE_SERVER, X_BIZCTX_DOMAIN, isDev } from 'config';
import { LANG_INTERFACE, langInterface } from 'service/lang';
import { CurrencyRate } from 'infrastructure/http/siteRepo';

export interface renderDataInterface {
    [key: string]: any | undefined
}

export const RENDER_INTERFACE = 'renderInterface';


export interface renderInterface {
    render(templatePath: string, data: renderDataInterface, customCode?: string): Promise<string>;
    preRender(template: string, data: renderDataInterface): string
}

@Service(RENDER_INTERFACE)
export class Render implements renderInterface {
    @Inject(TEMPLATE_INTERFACE) private readonly template: templateInterface;

    @Inject(LANG_INTERFACE) private readonly lang: langInterface;

    constructor() {
        defaults.extname = '.html';
        defaults.minimize = false;
        defaults.loader = (filename: string) => {
            const cacheKey = this.getTemplateCacheKey();
            const template = cache.get<templateEntity>(cacheKey);

            filename = filename.split(path.sep).join('/').replace(/^[A-z]:/, '');

            return template ? template[filename] : '';
        };
        this.definedImports();
    }

    // 定义宏函数
    private definedImports() {
        // 国际化
        defaults.imports.get_macro_value = (key: string) => this.lang.getText(key);

        // 格式化价格不包含code
        defaults.imports.format_price = (price: string, currencyRate: CurrencyRate) => {
            if (price === undefined || price === null) return '';
            return currencyRate.Position === 'left' ? `${currencyRate.Symbol}${parseFloat(price).toFixed(2)}` : `${parseFloat(price).toFixed(2)}${currencyRate.Symbol}`;
        };

        // 格式化价格包含code
        defaults.imports.format_price_append_code = (price: string, currencyRate: CurrencyRate) => {
            if (price === undefined || price === null) return '';
            return (currencyRate.Position === 'left' ? `${currencyRate.Symbol}${parseFloat(price).toFixed(2)}` : `${parseFloat(price).toFixed(2)}${currencyRate.Symbol}`) + currencyRate.Value;
        }
        ;

        // 对象转JSON字符串(可用在注入js对象中)
        defaults.imports.to_json = (target: renderDataInterface) => JSON.stringify(target ?? <renderDataInterface>{});

        // json解析
        defaults.imports.json_parse = (str: string) => {
            try {
                return JSON.parse(str);
            } catch {
                return {};
            }
        };

        // url编码
        defaults.imports.url_encode = (str: string) => {
            if (!str) return encodeURIComponent('{}');
            return encodeURIComponent(str).replace(/'/g, '\\u0027');
        };

        // 静态域名
        defaults.imports.static_source = (str: string) => {
            if (str.includes('wp-content')) {
                return str;
            }

            const domain = Container.get<string>(X_BIZCTX_DOMAIN);
            const hostArr = domain.split('.');

            hostArr[0] = 'static';

            return `//${hostArr.join('.')}${str}`;
        };

        // 静态domain
        defaults.imports.static_domain = () => {
            const domain = Container.get<string>(X_BIZCTX_DOMAIN);
            const hostArr = domain.split('.');

            hostArr[0] = 'static';

            return `//${hostArr.join('.')}`;
        };
    }

    private getTemplateCacheKey() {
        const layoutId = Container.get<string>(X_BIZCTX_LAYOUT);
        return `${layoutId}_templates`;
    }

    async render(templatePath: string, data: renderDataInterface, customCode = ''): Promise<string> {
        const layoutId = Container.get<string>(X_BIZCTX_LAYOUT);
        const cacheKey = this.getTemplateCacheKey();

        let routers;
        const routerCacheKey = `${layoutId}_routers`;
        if (!cache.get(routerCacheKey) || isDev) {
            routers = await this.template.getRouters(TEMPLATE_SERVER as string);
            cache.set(routerCacheKey, routers, 60);
        } else {
            routers = cache.get<routerInterface[]>(routerCacheKey);
        }

        let template = <templateEntity>{};
        if (!cache.get(cacheKey) || isDev) {
            template = await this.template.getTemplates(TEMPLATE_SERVER as string, routers as routerInterface[]);
            cache.set(cacheKey, template, 60);
        } else {
            template = cache.get(cacheKey) as templateEntity;
        }

        const render = compile(template[templatePath], data);
        const originalHtml = render(data);

        // 找出所有的script
        const bodyStart = originalHtml.indexOf('<body');
        const headHtml = originalHtml.slice(0, bodyStart);
        let bodyHtml = originalHtml.slice(bodyStart);
        const scripts = originalHtml.match(/<script[^>]+><\/script>/g);
        const uniqueScripts = new Set(scripts);

        // Insert custom code
        const headEnd = headHtml.lastIndexOf('</head>');
        let modifiedHeadHtml = `${headHtml.slice(0, headEnd)}${customCode}${headHtml.slice(headEnd)}`;

        // Remove all script tags
        uniqueScripts.forEach((script) => {
            const regexp = new RegExp(script, 'g');
            bodyHtml = bodyHtml.replace(regexp, '');
            modifiedHeadHtml = modifiedHeadHtml.replace(regexp, '');
        });

        // Add unique scripts at the end of the body
        const bodyEnd = bodyHtml.indexOf('</body>');
        const contentHtml = bodyHtml.slice(0, bodyEnd);
        const endHtml = bodyHtml.slice(bodyEnd);

        return `${modifiedHeadHtml}${contentHtml}${Array.from(uniqueScripts).join('')}${endHtml}`;
    }

    preRender(template: string, data: renderDataInterface) {
        try {
            if (template === '') return '';
            const render = compile(template, data);
            return render(data);
        } catch (error) {
            return '<script>console.log(\'pre render error\')</script>';
        }
    }
}
