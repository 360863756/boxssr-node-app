import { BodyParam, Controller, Get, Param, Post } from 'routing-controllers';
import { CATEGORY_INTERFACE, categoryInterface } from 'service/category';
import { pageParams } from 'service/render/site';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class CategoryController {
    @Inject(CATEGORY_INTERFACE) private readonly render: categoryInterface;

    @Get('/categories/:id')

    get(
        @Param('id') id?: string
    ): Promise<string> {
        return this.render.render(id);
    }

    @Post('/categories/:id')
    post(
        @Param('id') id: string,
            @BodyParam('config') config: pageParams
    ): Promise<string> {
        return this.render.preview(id,config);
    }
}
