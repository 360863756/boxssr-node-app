import { Controller, Get } from 'routing-controllers';
import { ACCOUNT_INTERFACE, accountInterface } from 'service/user/account';
import { LOGIN_INTERFACE, loginInterface } from 'service/user/login';
import { PASSWORD_FORGET_INTERFACE, passwordForgetInterface } from 'service/user/passwordForget';
import { PASSWORD_RESET_INTERFACE, passwordResetInterface } from 'service/user/passwordReset';
import { Inject, Service } from 'typedi';


@Controller()
@Service()
export class UserController {

    @Inject(ACCOUNT_INTERFACE) private readonly accountRender: accountInterface;
 
    @Inject(LOGIN_INTERFACE) private readonly loginRender: loginInterface;
 
    @Inject(PASSWORD_FORGET_INTERFACE) private readonly passwordForgetRender: passwordForgetInterface; 

    @Inject(PASSWORD_RESET_INTERFACE) private readonly passwordResetRender: passwordResetInterface; 

    @Get('/account')
    getAccount(): Promise<string> {
        return this.accountRender.render();
    }

    @Get('/auth/login')
    getLogin(): Promise<string> {
        return this.loginRender.render();
    }
  
    @Get('/auth/password/new')
    getPasswordForget(): Promise<string> {
        return this.passwordForgetRender.render();
    }

    @Get('/auth/password/edit')
    getPasswordReset(): Promise<string> {
        return this.passwordResetRender.render();
    }
  
}