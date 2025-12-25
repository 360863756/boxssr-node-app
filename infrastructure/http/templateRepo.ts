import fetch from 'node-fetch';
import { Service } from 'typedi';
import { logger } from '@vendor/logger';

export const TEMPLATE_INTERFACE = 'templateInterface';

export interface routerInterface {
    path: string;
    route: string;
    html: string
}

export interface templateEntity {
    [key: string]: string;
}

export interface templateInterface {
    // 获取模版路由文件
    getRouters(host: string): Promise<Array<routerInterface>>;
    // 获取模版内容
    getTemplates(host: string, routers: Array<routerInterface>): Promise<templateEntity>;
}

@Service(TEMPLATE_INTERFACE)
export class Template implements templateInterface {
    async getRouters(host: string): Promise<routerInterface[]> {
        try {
            const response = await fetch(`${host}/router.json`);
            const routers = await response.json();

            logger.info('router.json 获取成功');

            return routers;
        } catch(e) {
            logger.error(e);
            throw new Error(`${host}/router.json 模版路由获取失败`);
        }
    }

    async getTemplates(host: string, routers: routerInterface[]): Promise<templateEntity> {
        const tasks = routers.map(router => {
            let url: string;
            if (router.path) {
                url = `${host}/src/view/${router.html}`;
            } else {
                url = `${host}${router.html}`;
            }
            return fetch(url)
                .then(response => {
                    if(response.status === 404) {
                        return `${router.path ?? router.html} not found`;
                    }
                    return response.text();
                } )
                .then(html => ({
                    key: router.path || router.html,
                    html
                }));
        });

        try {
            const templates = await Promise.all(tasks);
            const result: templateEntity = {};

            logger.info('模版内容获取完成');

            templates.forEach(item => {
                result[item.key] = item.html;
            });

            return result;
        } catch(e) {
            logger.error(e);
            throw new Error('模版获取失败');
        }
    }
    
}
