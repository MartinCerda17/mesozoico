// Retrata cada planta fósil para las miniaturas del catálogo. Se usa con «npm run plantas».
import {ANTIGUAS} from '../src/vivo/antiguas.js'
import {ESPECIES} from '../src/vivo/especies.js'
import {retratista} from '../src/vivo/retrato.js'
const E=retratista()
window.retrata=id=>E.retrata(ANTIGUAS[id]||ESPECIES[id]).toDataURL('image/webp',.84)
window.listo=true
