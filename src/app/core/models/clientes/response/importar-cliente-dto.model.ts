import { RespuestaImportarListaClientesDTO } from "./respuesta-importar-lista-productos-dto.model";

 
export class ImportarClientesDTO {
    success: boolean;
    successArchivo: boolean;
    code: string;
    titleMessage: string;
    message: string;
    archivoValidado: string;
    lstClientes: RespuestaImportarListaClientesDTO[];
}
