import { Pagination , 
    repoUserInterface,
    REPO_HTTP_USER_INTERFACE,
    userInterface,
    userOrderInterface
} from 'infrastructure/http/userRepo';
import { Inject, Service } from 'typedi';

export const RENDER_USER_INTERFACE = 'renderUserInterface';

export interface renderUserInterface {
    getUserInfo(): Promise<userInterface | null>;
    getUserOrder(page?: Pagination): userOrderInterface;
}


@Service(RENDER_USER_INTERFACE)
export class RenderUser implements renderUserInterface {
    @Inject(REPO_HTTP_USER_INTERFACE) private readonly userRepo: repoUserInterface;
  
    async getUserInfo(): Promise<userInterface | null> {

        const userInfo = await this.userRepo.getUserInfo();

        return typeof userInfo === 'object' ? userInfo : null;
    }
  
    async getUserOrder(page?: Pagination | undefined): Promise<userOrderInterface> {
      
        page = page || {
            Page: 1,
            PageSize: 99,
        };

        const userOrder = await this.userRepo.getUserOrder({Pagination: page});

        return userOrder ?? {};
    }

}