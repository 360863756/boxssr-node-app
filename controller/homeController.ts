import { BodyParam, Controller, Get, Post } from 'routing-controllers';
import { HOME_INTERFACE, homeInterface } from 'service/home';
import { pageParams } from 'service/render/site';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class HomeController {
    @Inject(HOME_INTERFACE) private readonly render: homeInterface;

    @Get('/')
    get(): Promise<string> {
        return this.render.render();
    }

    @Get('/ping')
    getPing(): string {
        return 'pong';
    }

    @Post('/')
    post(
        @BodyParam('config') config: pageParams
    ): Promise<string> {
        return this.render.preview(config);
    }
}
