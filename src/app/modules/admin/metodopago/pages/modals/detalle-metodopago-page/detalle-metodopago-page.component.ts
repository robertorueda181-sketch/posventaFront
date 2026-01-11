import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MetodoPagosDTO } from 'app/core/models/inventario/metodopago/response/metodopagos-dto.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToolService } from 'app/core/services/tool/tool.service';

@Component({
  selector: 'app-detalle-metodopago-page',
  templateUrl: './detalle-metodopago-page.component.html',
  styleUrl: './detalle-metodopago-page.component.scss'
})
export class DetalleMetodopagoPageComponent implements OnInit {

  userInfoLogueado: DecodedToken;
  detalleMetodoPagoForm: UntypedFormGroup;

  public metodopago: MetodoPagosDTO;

  constructor(
    public matDialogRef: MatDialogRef<DetalleMetodopagoPageComponent>,
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,

    private _formBuilder: UntypedFormBuilder,
    private _toolService: ToolService,
  ) {
  }

  ngOnInit(): void {
    this.metodopago = this.paramsForms.metodopago;
    this.detalleMetodoPagoForm = this._formBuilder.group({
      nombre: [this.metodopago.nombre],
      descripcion: [this.metodopago.descripcion],
      color: [this.metodopago.color],
      orden: [this.metodopago.orden],
      fechaRegistro: [this.metodopago.fechaRegistro],
      fechaActualizacion: [this.metodopago.fechaActualizacion],
      activo: [this.metodopago.activo],
    });
    this.detalleMetodoPagoForm.disable();
  }

  compareObjects(o1: any, o2: any): boolean {
    return o1.codigoMoneda === o2.codigoMoneda;
  }

  cerrarVentanaEmergente() {
    this.matDialogRef.close();
  }

  isMobilSize(): boolean {
    return this._toolService.isMobilSize();
  }

}
