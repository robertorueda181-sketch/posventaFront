import { inject, Injectable } from '@angular/core';
import { FuseMockApiService } from '@fuse/lib/mock-api';
import { SecurityService } from 'app/core/auth/auth.service';
import { MenuRolDTO } from 'app/core/models/parametro/menu-rol-dto.model';
import { Numeracion } from 'app/core/resource/dictionary.constants';
import { cloneDeep } from 'lodash-es';

@Injectable({ providedIn: 'root' })
export class NavigationMockApi {

    public menuList: MenuRolDTO[]
    private _securityService = inject(SecurityService);

    constructor(private _fuseMockApiService: FuseMockApiService) {
        this.registerHandlers();
    }

    registerHandlers(): void {
        this._fuseMockApiService
            .onGet('api/common/navigation')
            .reply(() => {

                this.menuList = this._securityService.getMenuStorage();

                if (!this.menuList) {
                    this.menuList = [];
                }

                const buildNavigation = (menuStorage: MenuRolDTO[], aside: boolean) => {
                    const itemsById = new Map<string, MenuRolDTO>();
                    menuStorage.forEach(item => itemsById.set(item.hijoTexto, item));

                    const groupedByPadre = menuStorage.reduce((acc, item) => {
                        const padre = item.padre || 'root';
                        if (!acc[padre]) {
                            acc[padre] = [];
                        }
                        acc[padre].push(item);
                        return acc;
                    }, {} as Record<string, MenuRolDTO[]>);

                    const buildChildren = (items: MenuRolDTO[]): any[] => {
                        if (!items) {
                            return [];
                        }
                        return items.map(item => {
                            const children = groupedByPadre[item.hijoTexto];
                            const grandChildren = buildChildren(children);
                            return {
                                id: item.hijoTexto,
                                title: item.titulo,
                                type: grandChildren.length > 0 ? 'collapsable' : 'basic',
                                icon: item.icono,
                                link: grandChildren.length === 0 ? item.ruta : undefined,
                                children: grandChildren.length > 0 ? grandChildren : undefined,
                            };
                        });
                    };

                    const rootItems = menuStorage.filter(item => !item.padre || !itemsById.has(item.padre));
                    return buildChildren(rootItems);
                };

                const compactNavigation = buildNavigation(this.menuList, true);
                const defaultNavigation = buildNavigation(this.menuList, false);
                const horizontalNavigation = buildNavigation(this.menuList, false);

                return [
                    200,
                    {
                        compact: cloneDeep(compactNavigation),
                        default: cloneDeep(defaultNavigation),
                        horizontal: cloneDeep(horizontalNavigation),
                    },
                ];
            });
    }
}
