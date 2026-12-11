# Utilidades compartidas

Este documento reúne los componentes, servicios, directivas e interceptores disponibles para uso general dentro del proyecto.

Su objetivo es evitar duplicar funcionalidades, facilitar la reutilización de código y mantener un punto de referencia para que todo el equipo pueda identificar y aprovechar las herramientas existentes.

**Lineamiento para el equipo:** Si desarrollas una funcionalidad que pueda ser útil para otros módulos o compañeros, agrégala a este documento con una breve descripción de su propósito y uso.

## Componentes

| Componente | Descripción |
|---|---|
| `app-aviso-informativo` | Muestra un mensaje informativo/avisos en bloque con ícono (usa `p-message`), para comunicar instrucciones o estado. |
| `app-mensaje-ayuda-error` | Muestra mensajes de ayuda o errores de validación en formularios. |
| `CatalogoCrudComponente` | Centraliza el flujo CRUD de catálogos que utilizan formularios por fila. |
| `app-copiar-texto` | Permite copiar texto al portapapeles mediante una interacción visual. |
| `app-encabezado-pagina` | Estandariza los títulos y subtítulos de las páginas. |
| `app-etiqueta-formulario` | Estandariza las etiquetas de los campos de formulario. |
| `app-tarjeta` | Proporciona una estructura base y estilos homologados para las tarjetas del sistema. |
| `app-buscador` | Permite regresar texto a buscar con un retraso para evitar lanzar multiples peticiones de búsqueda |

## Servicios

| Servicio | Descripción |
|---|---|
| `BreadcrumbServicio` | Gestiona la información del breadcrumb, incluyendo las rutas y su comportamiento de navegación. |
| `ConfirmacionServicio` | Muestra diálogos de confirmación antes de ejecutar acciones. |
| `IslaNotificacionesServicio` | Muestra notificaciones temporales para informar sobre el resultado de las operaciones. |
| `MensajeCargaServicio` | Controla los mensajes de carga durante las operaciones. Puede utilizarse automáticamente mediante el interceptor HTTP o de forma manual. |
| `AlmacenamientoLocalServicio` | Permite almacenar y recuperar información mediante `localStorage`. |
| `ApiServicio` | Centraliza las peticiones HTTP hacia servicios y endpoints externos. |
| `MenuServicio` | Gestiona los elementos del menú, incluyendo rutas e iconos. |
| `ManejadorErroresServicio` | Interpreta los errores recibidos del servidor y proporciona información estructurada para su presentación. |

## Directivas

| Directiva | Descripción |
|---|---|
| `InputHacerMayusculas` | Convierte automáticamente a mayúsculas el contenido de elementos `input` y `textarea`. Útil para campos que requieren este formato, como el RFC. |

## Interceptores HTTP

| Interceptor | Descripción |
|---|---|
| `AutenticacionInterceptor` | Agrega el JWT a las peticiones HTTP e intenta renovar la autenticación cuando detecta que ha expirado. |
| `ErroresInterceptor` | Intercepta los errores HTTP, los interpreta y muestra la información correspondiente al usuario. |
| `CargandoInterceptor` | Muestra y oculta automáticamente el indicador de carga durante las peticiones HTTP. |

---

## Criterio de mantenimiento

Este documento es de uso compartido y debe mantenerse actualizado por todo el equipo.

Antes de desarrollar una funcionalidad que pueda ser reutilizable, consulta este catálogo para verificar si ya existe una solución. De igual forma, cuando desarrolles una nueva utilidad de uso general, incorpórala aquí para que los demás puedan conocerla y aprovecharla.