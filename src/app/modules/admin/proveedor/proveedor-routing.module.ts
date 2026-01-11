import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaProveedorPageComponent } from './pages/lista-proveedor-page.component';
 
const routes: Routes = [
  {
    path: '',
    children: [
      { path: '', component: ListaProveedorPageComponent, data: { title: 'Lista de Proveedor' } },
    ]
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProveedorRoutingModule { }
