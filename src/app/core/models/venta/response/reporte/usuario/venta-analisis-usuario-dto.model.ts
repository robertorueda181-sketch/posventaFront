import { EvolucionVentasFechaDTO } from "../categoria/evolucion-ventas-fecha-dto.model";
import { DistribucionVentasUsuariosDTO } from "./distribucion-ventas-usuarios-dto.model";
import { EvolucionVentasUsuariosFechaDTO } from "./evolucion-ventas-usuario-fecha-dto.model";
import { VentasUsuariosTopDiezDTO } from "./ventas-usuarios-top-diez-dto.model";
 
export class VentaAnalisisUsuariosDTO {
    lstEvolucionVentasUsuarioFecha: EvolucionVentasUsuariosFechaDTO[];
    evolucionVentasFecha: EvolucionVentasFechaDTO;
    distribucionVentasUsuario: DistribucionVentasUsuariosDTO;
    topDiezUsuariosVentas: VentasUsuariosTopDiezDTO;
}
