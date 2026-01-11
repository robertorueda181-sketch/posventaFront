import { RespuestaImportarListaMarcasDTO } from "./respuestar-importar-lista-marcas.model";

 
export class ImportarMarcasDTO {
    success: boolean;
    successArchivo: boolean;
    code: string;
    titleMessage: string;
    message: string;
    archivoValidado: string;
    lstMarcas: RespuestaImportarListaMarcasDTO[];
}