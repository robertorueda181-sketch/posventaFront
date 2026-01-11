import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaProductoPageComponent } from './pages/producto-page/lista-producto-page.component';
import { ListaCategoriaPageComponent } from './pages/categoria-page/lista-categoria-page.component';
import { ListaMarcaPageComponent } from './pages/marca-page/lista-marca-page.component';
 
const routes: Routes = [
  {
    path: '',
    children: [
      { path: 'productos', component: ListaProductoPageComponent, data: { title: 'Listado de los Productos' } },
      { path: 'categoria', component: ListaCategoriaPageComponent, data: { title: 'Categoría de Producto' } },
      { path: 'marca', component: ListaMarcaPageComponent, data: { title: 'Marca del Producto' } }
    ]
  }
];
 
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InventarioRoutingModule { }
