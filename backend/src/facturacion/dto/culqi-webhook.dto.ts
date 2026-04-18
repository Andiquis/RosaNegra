export class CulqiWebhookDto {
  // Dejamos el payload como any para almacenar el JSON crudo
  // y extraer solo los campos que nos interesan según la integración real.
  // Culqi envía un objeto con tipo de evento y data.object.
  [key: string]: any;
}
