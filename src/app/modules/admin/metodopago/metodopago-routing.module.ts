import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaMetodopagoPageComponent } from './pages/lista-metodopago-page.component';
 
const routes: Routes = [
  {
    path: '',
    children: [
      { path: 'lista', component: ListaMetodopagoPageComponent, data: { title: 'Lista de M' } },
    ]
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MetodoPagoRoutingModule { }
