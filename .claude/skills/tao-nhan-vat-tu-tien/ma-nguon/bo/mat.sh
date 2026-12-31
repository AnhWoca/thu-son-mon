cd "$(dirname "$(realpath "$0")")"
for d in nu nam; do [ $d = nu ] && Y=${Y:-1.27}; node chup3.mjs $d "(async()=>{const o={},M=await import('/ra/nguoi.js'),g='$d'==='nu'?'lan':'van';await n.dat({an:null,mauToc:null,da:null,mat:{}});run(1);const c=async(k,x)=>{await n.dat(x);o[k]=shot(${G:-0},window.Y??2.08,.56,0,420,420)};
for(const k of M.KIEU_MAT)await c('e_'+k,{kieuMat:k,khuon:'goc'});for(const k of M.KHUON[g])await c('f_'+k,{khuon:k,kieuMat:'goc'});for(const k of M.KHUON[g])await c('h_'+k,{khuon:k,kieuMat:M.MAT_HOP[k]});return o})()"; done
