import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { SharedModule } from 'app/shared/shared.module';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { ToolService } from 'app/core/services/tool/tool.service';
import { ProveedorRoutingModule } from './proveedor-routing.module';
import { ListaProveedorPageComponent } from './pages/lista-proveedor-page.component';
import { RegistroProveedorPageComponent } from './pages/modals/registro-proveedor-page/registro-proveedor-page.component';
import { ModificaProveedorPageComponent } from './pages/modals/modifica-proveedor-page/modifica-proveedor-page.component';
import { DetalleProveedorPageComponent } from './pages/modals/detalle-proveedor-page/detalle-proveedor-page.component';

const BASE_MODULES = [CommonModule, SharedModule,ProveedorRoutingModule];

const BASE_COMPONENTS = [
  ListaProveedorPageComponent,
];

const REGISTROS = [RegistroProveedorPageComponent,
  ModificaProveedorPageComponent,
  DetalleProveedorPageComponent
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
export class ProveedorModule { }
