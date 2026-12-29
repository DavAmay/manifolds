// Estructura del curso. «falta» marca las secciones que todavía no tienen texto en contenido/; «sinEj», las que no tienen ejercicios en el libro.
const s = (id, titulo, pp, extra = {}) => ({ id, titulo, pp, ...extra });
export const LIBROS = {
  dc: { corto: 'do Carmo', titulo: 'Differential Geometry of Curves and Surfaces', autor: 'Manfredo P. do Carmo', ed: 'Prentice-Hall, 1976' },
  lee: { corto: 'Lee', titulo: 'Manifolds and Differential Geometry', autor: 'Jeffrey M. Lee', ed: 'AMS, GSM 107, 2009' },
  lang: { corto: 'Lang', titulo: 'Differential and Riemannian Manifolds', autor: 'Serge Lang', ed: 'Springer, GTM 160' }
};
export const CAPITULOS = [
  { n: 1, libro: 'dc', titulo: 'Curvas', listo: true, figuras: 'cap1', secciones: [
    s('1-1', 'Dos maneras de mirar una curva', '1', { sinEj: true }), s('1-2', 'Curvas parametrizadas', '2–5'), s('1-3', 'Curvas regulares y longitud de arco', '5–11'), s('1-4', 'El producto vectorial', '11–16'),
    s('1-5', 'Teoría local: curvatura, torsión y triedro de Frenet', '16–26'), s('1-6', 'La forma canónica local', '27–30'), s('1-7', 'Propiedades globales de las curvas planas', '30–50')] },
  { n: 2, libro: 'dc', titulo: 'Superficies regulares', listo: true, figuras: 'cap2', secciones: [
    s('2-1', 'Qué cambia al pasar de curvas a superficies', '51', { sinEj: true }), s('2-2', 'Superficies regulares y valores regulares', '52–69'), s('2-3', 'Cambio de parámetros y funciones diferenciables', '69–83'), s('2-4', 'El plano tangente y la diferencial', '83–92'),
    s('2-5', 'La primera forma fundamental y el área', '92–102'), s('2-6', 'Orientación', '102–109'), s('2-7', 'Superficies compactas orientables como niveles', '109–114', { sinEj: true }), s('2-8', 'Qué mide el área', '114–117', { sinEj: true })] },
  { n: 3, libro: 'dc', titulo: 'La geometría de la aplicación de Gauss', listo: true, figuras: 'cap3', secciones: [
    s('3-1', 'Medir cuánto se curva una superficie', '134', { sinEj: true }), s('3-2', 'La aplicación de Gauss', '135–153'), s('3-3', 'La aplicación de Gauss en coordenadas', '153–175'), s('3-4', 'Campos de vectores', '175–187'), s('3-5', 'Superficies regladas y superficies mínimas', '188–213')] },
  { n: 4, libro: 'dc', titulo: 'Geometría intrínseca de las superficies', listo: true, figuras: 'cap4', secciones: [
    s('4-1', 'La geometría que se mide desde dentro', '217–218', { sinEj: true }), s('4-2', 'Isometrías y aplicaciones conformes', '218–231', { falta: true }), s('4-3', 'El teorema egregio y las ecuaciones de compatibilidad', '231–237', { falta: true }), s('4-4', 'Transporte paralelo y geodésicas', '238–264', { falta: true }),
    s('4-5', 'El teorema de Gauss–Bonnet', '264–283', { falta: true }), s('4-6', 'La aplicación exponencial y las coordenadas polares', '283–298', { falta: true }), s('4-7', 'Entornos convexos', '298–308', { falta: true })] },
  { n: 5, libro: 'dc', titulo: 'Geometría diferencial global', pp: '315–470' }
];
export const LEE = ['Variedades diferenciables', 'La estructura tangente', 'Inmersiones y sumersiones', 'Curvas e hipersuperficies en el espacio euclídeo', 'Grupos de Lie', 'Fibrados', 'Tensores', 'Formas diferenciales', 'Integración y teorema de Stokes', 'Cohomología de De Rham', 'Distribuciones y teorema de Frobenius', 'Conexiones y derivadas covariantes', 'Geometría riemanniana y semirriemanniana'];
export const LANG = ['Cálculo diferencial', 'Variedades', 'Fibrados vectoriales', 'Campos de vectores y ecuaciones diferenciales', 'Operaciones con campos y formas diferenciales', 'El teorema de Frobenius', 'Métricas', 'Derivadas covariantes y geodésicas', 'Curvatura', 'Formas de volumen', 'Integración de formas diferenciales', 'El teorema de Stokes', 'Aplicaciones del teorema de Stokes'];
export const SECCIONES = CAPITULOS.filter(c => c.listo).flatMap(c => c.secciones.filter(x => !x.falta).map(x => ({ ...x, cap: c })));
export const seccion = id => SECCIONES.find(x => x.id === id);
export const vecina = (id, d) => { const i = SECCIONES.findIndex(x => x.id === id); return SECCIONES[i + d]; };
