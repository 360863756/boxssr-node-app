import { Controller, Get, QueryParam } from 'routing-controllers';
import { SEARCH_INTERFACE, searchInterface } from 'service/search';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class SearchController {
    @Inject(SEARCH_INTERFACE) private readonly render: searchInterface;

    @Get('/search')
    get(
        @QueryParam('q') Keyword?: string
    ): Promise<string> {
        return this.render.render(Keyword || '');
    }
}