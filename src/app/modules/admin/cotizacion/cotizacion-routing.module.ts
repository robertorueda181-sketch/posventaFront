import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegistroCotizacionPageComponent } from './pages/registro-cotizacion-page/registro-cotizacion-page.component';
import { HistorialCotizacionPageComponent } from './pages/historial-cotizacion-page/historial-cotizacion-page.component';
 
const routes: Routes = [
  {
    path: '',
    children: [
      { path: 'registro', component: RegistroCotizacionPageComponent, data: { title: 'Registro de Cotización' } },
      { path: 'historial', component: HistorialCotizacionPageComponent, data: { title: 'Historial de las Cotización' } }
    ]
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CotizacionRoutingModule { }
