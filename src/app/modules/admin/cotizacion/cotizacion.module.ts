import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { SharedModule } from 'app/shared/shared.module';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { ToolService } from 'app/core/services/tool/tool.service';
import { CotizacionRoutingModule } from './cotizacion-routing.module';
import { RegistroCotizacionPageComponent } from './pages/registro-cotizacion-page/registro-cotizacion-page.component';
import { HistorialCotizacionPageComponent } from './pages/historial-cotizacion-page/historial-cotizacion-page.component';
import { DetalleCotizacionPageComponent } from './pages/historial-cotizacion-page/modals/detalle-cotizacion-page/detalle-cotizacion-page.component';
 
const BASE_MODULES = [CommonModule, SharedModule, CotizacionRoutingModule];

const BASE_COMPONENTS = [
  RegistroCotizacionPageComponent,
  HistorialCotizacionPageComponent,
];

const DETALLE = [
  DetalleCotizacionPageComponent
]

const PROVIDERS = [
  {
    provide: MAT_DATE_LOCALE,
    useFactory: (localeService: ToolService) => localeService.getuserInfoLogueadoCultureInfo(),
    deps: [ToolService]
  }
]

@NgModule({
  declarations: [BASE_COMPONENTS, DETALLE],
  imports: [BASE_MODULES],
  exports: [BASE_MODULES],
  providers: [DatePipe, PROVIDERS]
})
export class CotizacionModule { }
