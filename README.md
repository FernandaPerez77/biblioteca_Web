# Biblioteca Universitaria - Equipo A2

Frontend web para el sistema de biblioteca de la UTR (Proyecto Final III). Está hecho en React con Vite y sirve para consultar libros, pedir préstamos y llevar el control del inventario.

## ¿Qué hace la aplicación?

* **Login y Registro:** Manejo de sesiones con JWT. Dependiendo de si entras como `USER` o `ADMIN`, te muestra distintas opciones y protege las rutas.
* **Catálogo:** Permite buscar libros por título, autor o ISBN, filtrar por categoría y pedir prestado un ejemplar si hay copias disponibles.
* **Préstamos:** Muestra los préstamos que están activos. Si entras como administrador, aparece el botón para marcar un libro como devuelto (`PATCH /api/loans/books/{id}/return`).
* **Administración:** Sección exclusiva para el `ADMIN` donde se pueden registrar libros nuevos o editar los que ya existen.
* **Perfil:** Muestra los datos básicos de la cuenta, el rol actual y el botón para cerrar sesión.

## Tecnologías que usamos

* React + Vite
* React Router DOM
* JavaScript (ES6+)
* CSS en línea dentro de los componentes (sin librerías externas de estilos)
