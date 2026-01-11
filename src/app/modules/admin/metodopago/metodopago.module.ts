import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { SharedModule } from 'app/shared/shared.module';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { ToolService } from 'app/core/services/tool/tool.service';
import { MetodoPagoRoutingModule } from './metodopago-routing.module';
import { RegistroMetodopagoPageComponent } from './pages/modals/registro-metodopago-page/registro-metodopago-page.component';
import { ModificaMetodopagoPageComponent } from './pages/modals/modifica-metodopago-page/modifica-metodopago-page.component';
import { DetalleMetodopagoPageComponent } from './pages/modals/detalle-metodopago-page/detalle-metodopago-page.component';
import { ListaMetodopagoPageComponent } from './pages/lista-metodopago-page.component';
 
const BASE_MODULES = [CommonModule, SharedModule,MetodoPagoRoutingModule];

const BASE_COMPONENTS = [
  ListaMetodopagoPageComponent,
];

const REGISTROS = [RegistroMetodopagoPageComponent,
  ModificaMetodopagoPageComponent,
  DetalleMetodopagoPageComponent
]
 
const PROVIDERS = [
  {
    provide: MAT_DATE_LOCALE,
    useFactory: (localeService: ToolService) => localeService.getuserInfoLogueadoCultureInfo(),
    deps: [ToolService]
  }
]

@NgModule({
  declarations: [BASE_COMPONENTS, REGISTROS],
  imports: [BASE_MODULES],
  exports: [BASE_MODULES],
  providers: [PROVIDERS]
})
export class MetodoPagoModule { }
