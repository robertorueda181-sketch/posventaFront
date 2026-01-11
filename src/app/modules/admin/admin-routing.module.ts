import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'inicio',
    loadChildren: () => import('../admin/inicio/inicio.module').then(m => m.InicioModule)
  },
  {
    path: 'ventas',
    loadChildren: () => import('../admin/ventas/ventas.module').then(m => m.VentasModule)
  },
  {
    path: 'cotizacion',
    loadChildren: () => import('../admin/cotizacion/cotizacion.module').then(m => m.CotizacionModule)
  },
  {
    path: 'inventario',
    loadChildren: () => import('../admin/inventario/inventario.module').then(m => m.InventarioModule)
  },
  {
    path: 'clientes',
    loadChildren: () => import('../admin/clientes/clientes.module').then(m => m.ClientesModule)
  },
  {
    path: 'proveedor',
    loadChildren: () => import('../admin/proveedor/proveedor.module').then(m => m.ProveedorModule)
  },
  {
    path: 'usuarios',
    loadChildren: () => import('../admin/usuarios/usuarios.module').then(m => m.UsuariosModule)
  },
  {
    path: 'metodopago',
    loadChildren: () => import('../admin/metodopago/metodopago.module').then(m => m.MetodoPagoModule)
  },
  {
    path: 'negocio',
    loadChildren: () => import('../admin/negocio/negocio.module').then(m => m.NegocioModule)
  },
  {
    path: 'parametro',
    loadChildren: () => import('../admin/parametro/parametro.module').then(m => m.ParametroModule)
  },
  {
    path: 'configuracion',
    loadChildren: () => import('../admin/configuracion/configuracion.module').then(m => m.ConfiguracionModule)
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
