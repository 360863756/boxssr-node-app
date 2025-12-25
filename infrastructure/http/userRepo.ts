import { Service } from 'typedi';
import { logger } from '@vendor/logger';
import { request } from './baseRequest';

export const REPO_HTTP_USER_INTERFACE = 'repoUserInterface';

export interface Pagination {
    Page: number;
    PageSize: number;
}

export interface userInterface {
    [key: string]: any
}

export interface userOrderInterface {
    [key: string]: any
}

export interface userOrderQuery {
    Pagination: Pagination;
}

export interface repoUserInterface {
    getUserInfo(): Promise<userInterface>
    getUserOrder(query: userOrderQuery): Promise<userInterface>
}

@Service(REPO_HTTP_USER_INTERFACE)
class repo implements repoUserInterface{
    async getUserInfo(): Promise<userInterface> {
        try {
            const res = await request<any>({
                url: '/api/user/info',
                method: 'GET',
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取用户信息失败!!${e}`);
            return {};
        }
    }

    async getUserOrder(query: userOrderQuery): Promise<userOrderInterface> {
    
        const params = {
            page: query.Pagination.Page,
            per_page: query.Pagination.PageSize
        };

        try {
            const res = await request<any>({
                url: '/api/user/orders',
                method: 'GET',
                params, 
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取用户订单失败!!${e}`);
            return {};
        }
    }
}