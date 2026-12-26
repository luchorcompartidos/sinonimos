// Prueba las reglas de concordancia de index.html sin navegador ni conexión. Uso: node pruebas/prueba-gramatica.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const src = /<script id="gramatica">([\s\S]*?)<\/script>/.exec(html)[1];
const Gram = new Function(src + "\nreturn Gram;")();
// Diccionario mínimo inventado: lema -> clase
const S = {m: "sustantivo masculino", f: "sustantivo femenino", mf: "sustantivo masculino y femenino"};
const pal = (l, c, s = [], m = []) => ({w: l, j: null, sig: [{l, s: [{c, m, s: s.map(w => ({w})), a: []}]}]});
const fin = {ar: ["o,as/ás,a,amos,áis,an", "é,aste,ó,amos,asteis,aron", "aba,abas,aba,ábamos,abais,aban", "e,es,e,emos,éis,en", "a/á,e,,ad,en", "ando", "ado"],
             er: ["o,es/és,e,emos,éis,en", "í,iste,ió,imos,isteis,ieron", "ía,ías,ía,íamos,íais,ían", "a,as,a,amos,áis,an", "e/é,a,,ed,an", "iendo", "ido"],
             ir: ["o,es/ís,e,imos,ís,en", "í,iste,ió,imos,isteis,ieron", "ía,ías,ía,íamos,íais,ían", "a,as,a,amos,áis,an", "e/í,a,,id,an", "iendo", "ido"]};
const P = ["singular_first_person","singular_second_person","singular_third_person","plural_first_person","plural_second_person","plural_third_person"];
function verbo(inf, s = [], cambia = {}){
  const r = inf.slice(0, -2), t = inf.slice(-2), F = fin[t], fila = x => Object.fromEntries(x.split(",").map((f, k) => [P[k], f.split("/").map(y => r + y).join(" / ")]));
  const fut = suf => Object.fromEntries(suf.split(",").map((f, k) => [P[k], inf + f]));
  const im = F[4].split(",").map(f => f.split("/").map(y => r + y).join(" / "));
  const c = {non_personal: {infinitive: inf, gerund: r + F[5], participle: r + F[6]}, indicative: {present: fila(F[0]), preterite: fila(F[1]), imperfect: fila(F[2]), future: fut("é,ás,á,emos,éis,án"), conditional: fut("ía,ías,ía,íamos,íais,ían")},
    subjunctive: {present: fila(F[3])}, imperative: {singular_second_person: im[0], singular_formal_second_person: im[1], plural_second_person: im[3], plural_formal_second_person: im[4]}};
  Object.assign(c.indicative.preterite, cambia.pret || {});
  return {...pal(inf, "verbo intransitivo", s), j: Gram.conj(c)};
}
const anduve = {pret: Object.fromEntries("anduve,anduviste,anduvo,anduvimos,anduvisteis,anduvieron".split(",").map((f, k) => [P[k], f]))};
const mas = (d, ...sig) => ({...d, sig: [...d.sig, ...sig.flatMap(x => x.sig)]});
const con = (d, t) => { d.sig[0].s[0].d = t; return d; };
const D = {
  alborozo: pal("alborozo", S.m, ["alegría"]), alborozado: pal("alborozado, alborozada", "adjetivo", ["contento, contenta"]), "júbilo": pal("júbilo", S.m), "jubiloso": con(pal("jubiloso, jubilosa", "adjetivo"), "Lleno de júbilo"), jubilado: pal("jubilado, jubilada", "adjetivo"),
  enojo: pal("enojo", S.m), enojoso: con(pal("enojoso, enojosa", "adjetivo"), "Que causa enojo"), enojar: con(verbo("enojar"), "Causar enojo"), "alegría": pal("alegría", S.f, ["júbilo"]), mesa: pal("mesa", S.f), noche: pal("noche", S.f), alegrar: verbo("alegrar"), aburrir: verbo("aburrir"),
  casa: pal("casa", S.f, ["hogar", "vivienda", "habitación", "departamento"]), hogar: pal("hogar", S.m, ["casa"]), vivienda: pal("vivienda", S.f), departamento: pal("departamento", S.m), "habitación": pal("habitación", S.f), agua: pal("agua", S.f, ["líquido", "bebida"]), "líquido": pal("líquido", S.m), bebida: pal("bebida", S.f, ["agua"]),
  problema: pal("problema", S.m, ["dificultad", "inconveniente"]), dificultad: pal("dificultad", S.f), profesor: pal("profesor, profesora", S.mf, ["maestro, maestra", "docente"]), maestro: pal("maestro, maestra", S.mf), docente: pal("docente", S.mf), "peón": pal("peón", S.m),
  descanso: pal("descanso", S.m, ["vacaciones"]), vacaciones: pal("vacaciones", S.f, [], ["usado más en plural"]), "conversación": pal("conversación", S.f, ["charla", "diálogo"]), "diálogo": pal("diálogo", S.m), arma: pal("arma", S.f), pistola: pal("pistola", S.f, ["arma"]), historia: pal("historia", S.f, ["cuento"]), cuento: pal("cuento", S.m, ["historia"]),
  alegre: pal("alegre", "adjetivo", ["contento, contenta", "feliz"]), contento: mas(pal("contento, contenta", "adjetivo", ["alegre", "alborozado, alborozada"]), pal("contento, contenta", S.m, ["alborozo", "júbilo", "alegría"])), feliz: pal("feliz", "adjetivo", ["contento, contenta", "bueno, buena"]), bueno: pal("bueno, buena", "adjetivo"), bonito: pal("bonito, bonita", "adjetivo", ["encantador, encantadora", "ideal"]), encantador: pal("encantador, encantadora", "adjetivo"), ideal: pal("ideal", "adjetivo"),
  "frío": pal("frío, fría", "adjetivo"), limpio: pal("limpio, limpia", "adjetivo"), canto: pal("canto", S.m), "niña": pal("niño, niña", S.mf, ["muchacho, muchacha"]), muchacho: pal("muchacho, muchacha", S.mf),
  caminar: verbo("caminar", ["andar", "marcharse"]), andar: verbo("andar", ["caminar"], anduve), marcharse: {...verbo("marchar")}, cantar: verbo("cantar", ["entonar"]), entonar: verbo("entonar"), comer: verbo("comer", ["cenar"]), cenar: verbo("cenar"), recordar: verbo("recordar", ["pensar"]), pensar: verbo("pensar", ["meditar"]), meditar: verbo("meditar"),
};
const busca = async w => D[w] || Object.values(D).find(d => Gram.esForma(d, w)) || null;
let ok = 0, mal = 0;
async function es(frase, cambios, espera, aviso){
  const T = Gram.palabras(frase), cs = cambios.map(([w, base, x = {}]) => ({i: T.findIndex(t => t.o === w), base, b: x.b || w.toLowerCase(), g: null, manual: null, crudo: false, ...x}));
  const r = await Gram.calcula(frase, cs, new Set(cambios.sin || []), busca), da = Gram.arma(frase, r.T, r.v), av = r.avisos.join(" | ");
  const bien = da === espera && (aviso ? av.includes(aviso) : aviso === undefined || !av);
  bien ? ok++ : (mal++, console.log("FALLÓ", JSON.stringify(frase), "\n  da     ", da, "\n  espera ", espera, "\n  avisos ", av));
}
(async () => {
  // Género y número: artículo, adjetivos y atributo
  await es("La casa blanca es muy linda.", [["casa", "hogar"]], "El hogar blanco es muy lindo.", "");
  await es("Vivo en una casa antigua y pequeña", [["casa", "departamento"]], "Vivo en un departamento antiguo y pequeño", "");
  await es("Las casas blancas estaban vacías", [["casas", "hogar"]], "Los hogares blancos estaban vacías");
  await es("la puerta de la casa blanca", [["casa", "hogar"]], "la puerta del hogar blanco", "");
  await es("Volvió a la casa", [["casa", "hogar"]], "Volvió al hogar", "");
  await es("Volvió del hogar", [["hogar", "casa"]], "Volvió de la casa", "");
  await es("Tengo un problema serio", [["problema", "dificultad"]], "Tengo una dificultad serio");
  await es("Todas esas casas nuevas", [["casas", "departamento"]], "Todos esos departamentos nuevos", "");
  await es("El agua fría", [["agua", "bebida"]], "La bebida fría", "");
  await es("El agua fría", [["agua", "líquido"]], "El líquido frío", "");
  await es("La pistola cargada", [["pistola", "arma"]], "El arma cargada", "");
  await es("Las pistolas", [["pistolas", "arma"]], "Las armas", "");
  await es("La casa limpia", [["casa", "hogar"]], "El hogar limpio", "");
  await es("La niña canta bien", [["niña", "muchacho, muchacha"]], "La muchacha canta bien", "");
  await es("La casa canta sola", [["casa", "hogar"]], "El hogar canta sola", "");
  await es("La profesora nueva llegó", [["profesora", "maestro, maestra"]], "La maestra nueva llegó", "");
  await es("Las profesoras", [["profesoras", "docente"]], "Las docentes", "");
  await es("El descanso fue largo", [["descanso", "vacaciones"]], "Las vacaciones fueron largo");
  // Adjetivos
  await es("Las chicas estaban alegres", [["alegres", "contento, contenta"]], "Las chicas estaban contentas", "");
  await es("Ella está alegre", [["alegre", "contento, contenta"]], "Ella está contenta", "");
  await es("Estaba alegre", [["alegre", "contento, contenta", {g: "f"}]], "Estaba contenta", "");
  await es("Estaba alegre", [["alegre", "contento, contenta"]], "Estaba contento", "género");
  await es("Fue un feliz día", [["feliz", "bueno, buena"]], "Fue un buen día", "");
  await es("Unas casas bonitas", [["bonitas", "encantador, encantadora"]], "Unas casas encantadoras", "");
  await es("Unas casas bonitas", [["bonitas", "ideal"]], "Unas casas ideales", "");
  // Verbos
  await es("Ella caminaba despacio", [["caminaba", "andar"]], "Ella andaba despacio", "");
  await es("Vos caminás mucho", [["caminás", "andar"]], "Vos andás mucho", "");
  await es("Ayer caminamos mucho", [["caminamos", "andar"]], "Ayer anduvimos mucho");
  await es("Ellos caminaron", [["caminaron", "andar"]], "Ellos anduvieron", "");
  await es("Ellos caminaron", [["caminaron", "marcharse"]], "Ellos se marcharon", "");
  await es("Habían caminado temprano", [["caminado", "marcharse"]], "Se habían marchado temprano", "");
  await es("Ella canta", [["canta", "entonar", {b: "cantar"}]], "Ella entona", "");
  await es("Quiero comer", [["comer", "cenar"]], "Quiero cenar", "");
  await es("Yo recuerdo", [["recuerdo", "pensar", {b: "recordar"}]], "Yo pensar", "No pude");
  await es("Pienso pensar en vos", [["pensar", "meditar"]], "Pienso meditar en vos", "preposición «en»");
  // Clase de palabra: [palabra, sinónimo elegido, opciones que se ofrecen]
  const clase = async (frase, w, base, espera, quedan) => {
    const T = Gram.palabras(frase), k = T.findIndex(t => t.o === w), o = await Gram.opciones(T.map(t => t.o), T.map(t => t.sep), k, w, base, busca), da = o.ops.join(" | ");
    da === espera ? ok++ : (mal++, console.log("FALLÓ clase", frase, base, "\n  da", da, "\n  espera", espera));
    if(quedan) await es(frase, [[w, o.ops[0], {de: base}]], quedan, "pasó a");
  };
  const F = "El no estaba contento por lo que podía llegar a suceder";
  await clase(F, "contento", "alborozo", "alborozado, alborozada", "El no estaba alborozado por lo que podía llegar a suceder");
  await clase("Ellas estaban muy contentas", "contentas", "alborozo", "alborozado, alborozada", "Ellas estaban muy alborozadas");
  await clase(F, "contento", "júbilo", "jubiloso, jubilosa", "El no estaba jubiloso por lo que podía llegar a suceder");
  await clase(F, "contento", "enojo", "enojado, enojada | enojoso, enojosa");
  await clase(F, "contento", "alegría", "alegre");
  await clase(F, "contento", "aburrir", "aburrido, aburrida");
  await clase(F, "contento", "feliz", "feliz");
  await clase("Ella estaba enojada", "enojada", "júbilo", "jubiloso, jubilosa", "Ella estaba jubilosa");
  await es("Ella estaba enojada", [["enojada", "aburrir"]], "Ella estaba aburrida", "");
  await es("Ella estaba enojada", [["enojada", "contento, contenta"]], "Ella estaba contenta", "");
  await es("Ella había caminado", [["caminado", "andar"]], "Ella había andado", "");
  await clase("Lo dijo con contento", "contento", "alborozo", "alborozo");
  await clase("Su alegría es grande", "alegría", "alborozado, alborozada", "alborozo");
  await clase("La casa es grande", "casa", "hogar", "hogar");
  await clase("Ella caminaba", "caminaba", "andar", "andar");
  await es(F, [["contento", "mesa"]], "El no estaba mesa por lo que podía llegar a suceder", "va un adjetivo");
  // Sonido
  await es("charla y conversación", [["conversación", "historia"]], "charla e historia", "");
  await es("charla e historia", [["historia", "cuento"]], "charla y cuento", "");
  // Dos cambios y deshacer
  await es("La casa bonita", [["casa", "hogar"], ["bonita", "encantador, encantadora"]], "El hogar encantador", "");
  await es("Ella caminaba", [["caminaba", "andar", {manual: "andaría"}]], "Ella andaría");
  await es("Ella caminaba", [["caminaba", "andar", {crudo: true}]], "Ella andar");
  await es("La casa blanca", Object.assign([["casa", "hogar"]], {sin: [2]}), "El hogar blanca", "");
  // Piezas sueltas
  for(const [a, b] of [["joven","jóvenes"],["camión","camiones"],["luz","luces"],["mes","meses"],["crisis","crisis"],["examen","exámenes"],["carácter","caracteres"],["papel","papeles"],["francés","franceses"]]) Gram.plural(a) === b ? ok++ : (mal++, console.log("FALLÓ plural", a, Gram.plural(a)));
  for(const [a, b] of [["agua",1],["aula",1],["hambre",1],["área",1],["amiga",0],["acción",0],["habitación",0],["actriz",0],["hacha",1]]) Gram.aTonica(a) === !!b ? ok++ : (mal++, console.log("FALLÓ a tónica", a));
  console.log(ok, "pruebas ok", mal ? mal + " con error" : ""); process.exit(mal ? 1 : 0);
})();
