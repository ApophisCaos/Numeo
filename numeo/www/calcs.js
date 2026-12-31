// Cada item: 'Nome':[campos, função]. Campo "Rótulo=valor"; ~ é texto
const F=n=>Number.isFinite(n)?n.toLocaleString('pt-BR',{maximumFractionDigits:4}):'—';
const R=n=>Number.isFinite(n)?n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):'—';
const parcela=(v,i,n)=>i?v*i/100/(1-(1+i/100)**-n):v/n;
// Tabelas de 2026
function inss(s){let t=0,a=0;for(const [l,p] of [[1621,.075],[2902.84,.09],[4354.27,.12],[8475.55,.14]]){t+=Math.max(0,Math.min(s,l)-a)*p;a=l;}return t;}
function irrf(s,dep=0){
  const b=s-Math.max(inss(s)+dep*189.59,607.2);
  const [,p,d]=[[2428.8,0,0],[2826.65,.075,182.16],[3751.05,.15,394.16],[4664.68,.225,675.49],[Infinity,.275,908.73]].find(f=>b<=f[0]);
  const ir=Math.max(0,b*p-d),red=s<=5000?312.89:s<=7350?978.62-.133145*s:0;
  return Math.max(0,ir-red);
}
const liq=(s,dep)=>`Bruto ${R(s)}\nINSS ${R(inss(s))}\nIR ${R(irrf(s,dep))}\nLíquido ${R(s-inss(s)-irrf(s,dep))}`;
const mdc=(a,b)=>b?mdc(b,a%b):Math.abs(a);
const frac=(n,d)=>{const g=mdc(n,d)*Math.sign(d);return d?`${n/g}/${d/g} = ${F(n/d)}`:'—';};
const unid=(u)=>[['Valor=1','~De (1ª unidade)='+Object.keys(u)[0],'~Para='+Object.keys(u)[1]],(v,a,b)=>u[a]&&u[b]?F(v*u[a]/u[b])+' '+b:'Use: '+Object.keys(u).join(', ')];

const CALCS={
Dinheiro:{
 'Porcentagem':[['Valor=200','Percentual=10','Outro valor=50'],(v,p,o)=>`${p}% de ${F(v)} = ${F(v*p/100)}\n+${p}%: ${F(v*(1+p/100))}\n${F(o)} é ${F(o/v*100)}% de ${F(v)}`],
 'Descontos':[['Preço=100','Desconto %=15'],(v,p)=>`Paga ${R(v*(1-p/100))}\nEconomia ${R(v*p/100)}`],
 'Juros simples e compostos':[['Capital=1000','Taxa % ao mês=1','Meses=12'],(c,i,n)=>`Simples ${R(c*(1+i/100*n))}\nCompostos ${R(c*(1+i/100)**n)}`],
 'Financiamento e empréstimo':[['Valor=10000','Entrada=0','Taxa % ao mês=2','Parcelas=12'],(v,e,i,n)=>{const p=parcela(v-e,i,n);return `Price: ${n}x ${R(p)}\nTotal ${R(p*n+e)}\nSAC: 1ª ${R((v-e)/n+(v-e)*i/100)}, última ${R((v-e)/n*(1+i/100))}`}],
 'Investimento e rentabilidade':[['Inicial=1000','Aporte mensal=100','Taxa % ao mês=1','Meses=12'],(c,a,i,n)=>{const q=(1+i/100)**n,t=c*q+a*(i?(q-1)/(i/100):n),inv=c+a*n;return `Total ${R(t)}\nInvestido ${R(inv)}\nRendimento ${F((t/inv-1)*100)}% (sem impostos)`}],
 'Correção monetária':[['Valor=1000','Índice acumulado %=5'],(v,i)=>`Corrigido ${R(v*(1+i/100))}`],
 'Conversão de moedas':[['Valor=10','Cotação atual (R$)=5'],(v,c)=>`${R(v*c)}\nInverso: ${F(v/c)}`],
 'Impostos':[['Valor=100','Alíquota %=10'],(v,a)=>`Imposto ${R(v*a/100)}\nCom imposto por fora ${R(v*(1+a/100))}\nSem imposto ${R(v*(1-a/100))}`],
 'Divisão de contas':[['Conta=150','Gorjeta %=10','Pessoas=3'],(v,g,p)=>`Cada um ${R(v*(1+g/100)/p)}`],
 'Orçamento':[['Renda=3000','Moradia=1000','Alimentação=600','Transporte=300','Outros=400'],(r,...g)=>{const t=g.reduce((a,b)=>a+b);return `Gastos ${R(t)}\nSobra ${R(r-t)}`}]},
Trabalho:{
 'Salário líquido':[['Salário bruto=3000','Dependentes=0'],liq],
 'Décimo terceiro':[['Salário=3000','Meses trabalhados=12','Dependentes=0'],(s,m,d)=>liq(s*m/12,d)],
 'Férias':[['Salário=3000','Dias=30','Dependentes=0'],(s,n,d)=>liq(s*n/30*4/3,d)],
 'Rescisão (estimativa)':[['Salário=3000','Anos completos=1','Dias no mês=15','Meses para 13º=6','Meses para férias=6','Férias vencidas (0/1)=0','Saldo FGTS=3000','~Tipo: demissão, pedido, acordo=demissão'],(s,a,d,m13,mf,fv,fg,t)=>{const k=/^ped/i.test(t)?0:/^ac/i.test(t)?.5:1;const l=[s*d/30,s*Math.min(90,30+3*a)/30*k,s*m13/12,s*mf/12*4/3+fv*s*4/3,fg*.4*k];return ['Saldo','Aviso','13º','Férias','Multa FGTS'].map((n,i)=>n+' '+R(l[i])).join('\n')+'\nTotal bruto '+R(l.reduce((x,y)=>x+y))}],
 'Horas trabalhadas':[['~Entrada=08:00','~Saída=17:00','Intervalo (min)=60','Dias=1'],(e,s,i,d)=>{const m=t=>{const [h,n]=t.split(':');return h*60+ +n};const x=((m(s)-m(e)+1440)%1440-i)*d;return `${Math.floor(x/60)}h ${x%60}min`}],
 'Horas extras':[['Salário=3000','Jornada mensal=220','Horas extras=10','Adicional %=50'],(s,j,h,a)=>`Hora extra ${R(s/j*(1+a/100))}\nTotal ${R(s/j*(1+a/100)*h)}`],
 'Produtividade':[['Unidades=100','Horas=8','Pessoas=2'],(u,h,p)=>`${F(u/h)} por hora\n${F(u/h/p)} por pessoa/hora`],
 'Margem e markup':[['Custo=50','Preço=80'],(c,p)=>`Lucro ${R(p-c)}\nMargem ${F((p-c)/p*100)}%\nMarkup ${F(p/c)}x`],
 'Precificação':[['Custo=50','Impostos %=6','Comissão %=5','Lucro %=20'],(c,i,m,l)=>`Preço ${i+m+l<100?R(c/(1-(i+m+l)/100)):'—'}`],
 'Custo de produção':[['Matéria-prima=500','Mão de obra=800','Indiretos=200','Unidades=100'],(a,b,c,u)=>`Total ${R(a+b+c)}\nPor unidade ${R((a+b+c)/u)}`],
 'Comissão de vendas':[['Vendas=10000','Comissão %=5','Fixo=0'],(v,c,f)=>`Comissão ${R(v*c/100)}\nTotal ${R(f+v*c/100)}`],
 'Ponto de equilíbrio':[['Custos fixos=5000','Preço unitário=50','Custo variável=30'],(f,p,v)=>p>v?`${Math.ceil(f/(p-v))} unidades\n${R(Math.ceil(f/(p-v))*p)}`:'Preço deve superar o custo'],
 'Fluxo de caixa':[['Saldo inicial=1000','Entradas=5000','Saídas=4000'],(i,e,s)=>`Resultado ${R(e-s)}\nSaldo final ${R(i+e-s)}`]},
Converter:{
 'Comprimento e distância':unid({m:1,km:1000,cm:.01,mm:.001,milha:1609.344,pol:.0254,pé:.3048}),
 'Peso e massa':unid({kg:1,g:.001,t:1000,libra:.45359237,onça:.028349523}),
 'Temperatura':[['Valor=25','~De (C, F ou K)=C'],(v,d)=>{d=d.toUpperCase();const c=d==='F'?(v-32)*5/9:d==='K'?v-273.15:v;return `${F(c)} °C\n${F(c*9/5+32)} °F\n${F(c+273.15)} K`}],
 'Volume':unid({L:1,mL:.001,m3:1000,galão:3.785411784}),
 'Velocidade':unid({'km/h':1,'m/s':3.6,mph:1.609344,nó:1.852}),
 'Área':unid({m2:1,km2:1e6,ha:1e4,cm2:1e-4,acre:4046.856}),
 'Tempo':unid({h:3600,min:60,s:1,dia:86400,semana:604800}),
 'Armazenamento':unid({GB:1024**3,MB:1024**2,KB:1024,TB:1024**4,B:1,bit:.125})},
'Ciência':{
 'Física: movimento':[['Distância (m)=100','Tempo (s)=10','Massa (kg)=70'],(d,t,m)=>`Velocidade ${F(d/t)} m/s\nQuantidade de movimento ${F(m*d/t)} kg·m/s`],
 'Mecânica':[['Massa (kg)=10','Aceleração (m/s²)=9.81','Distância (m)=2','Velocidade (m/s)=3'],(m,a,d,v)=>`Força ${F(m*a)} N\nTrabalho ${F(m*a*d)} J\nCinética ${F(m*v*v/2)} J`],
 'Química':[['Massa (g)=58.44','Massa molar (g/mol)=58.44','Volume (L)=1'],(m,M,v)=>`${F(m/M)} mol\n${F(m/M/v)} mol/L`],
 'Elétrica':[['Tensão (V)=127','Resistência (Ω)=50','Horas de uso=30'],(v,r,h)=>`Corrente ${F(v/r)} A\nPotência ${F(v*v/r)} W\nConsumo ${F(v*v/r*h/1000)} kWh`],
 'Energia e potência':[['Energia (J)=3600','Tempo (s)=60'],(e,t)=>`Potência ${F(e/t)} W\n${F(e/4.184)} cal\n${F(e/3.6e6)} kWh`],
 'Densidade':[['Massa (kg)=10','Volume (m³)=2'],(m,v)=>`${F(m/v)} kg/m³`],
 'Pressão':[['Força (N)=100','Área (m²)=2'],(f,a)=>`${F(f/a)} Pa\n${F(f/a/101325)} atm`],
 'Geometria':[['Lado a ou raio=3','Lado b=4','Altura=5'],(a,b,h)=>`Retângulo: área ${F(a*b)}\nTriângulo (base a): ${F(a*h/2)}\nCírculo: área ${F(Math.PI*a*a)}, perímetro ${F(2*Math.PI*a)}\nCaixa: volume ${F(a*b*h)}\nCilindro: ${F(Math.PI*a*a*h)}`],
 'Trigonometria':[['Ângulo (graus)=30','Cateto a=3','Cateto b=4'],(g,a,b)=>{const r=g*Math.PI/180;return `sen ${F(Math.sin(r))}\ncos ${F(Math.cos(r))}\ntan ${F(Math.tan(r))}\nHipotenusa ${F(Math.hypot(a,b))}`}]},
'Dia a dia':{
 'IMC':[['Peso (kg)=70','Altura (cm)=170'],(p,a)=>{const i=p/(a/100)**2;return `IMC ${i.toFixed(1)}\n${i<18.5?'Abaixo do peso':i<25?'Peso normal':i<30?'Sobrepeso':'Obesidade'} (referência para adultos)`}],
 'Calorias (estimativa)':[['Peso (kg)=70','Altura (cm)=170','Idade=30','~Sexo (M/F)=F','Atividade (1.2 a 1.9)=1.4'],(p,a,i,s,f)=>`Gasto diário ≈ ${Math.round((10*p+6.25*a-5*i+(/m/i.test(s)?5:-161))*f)} kcal`],
 'Consumo de água':[['Peso (kg)=70'],p=>`≈ ${F(p*35/1000)} L por dia (referência geral)`],
 'Idade':[['~Nascimento (dd/mm/aaaa)=01/01/2000'],s=>{const [d,m,a]=s.split('/').map(Number),h=new Date();if(!a||a<1900)return '—';return `${h.getFullYear()-a-(h<new Date(h.getFullYear(),m-1,d)?1:0)} anos`}],
 'Combustível':[['Distância (km)=300','Km por litro=12','Preço do litro=6'],(d,k,p)=>`${F(d/k)} L\n${R(d/k*p)}`]}
};

function formulario([campos,fn]){
  area.innerHTML=campos.map((c,i)=>{const t=c[0]==='~',[r,v]=c.replace('~','').split('=');return `<label class="linha">${r}<input id="f${i}" type="${t?'text':'number'}" inputmode="${t?'text':'decimal'}" value="${v}"></label>`}).join('')+'<div class="tela" style="white-space:pre-line;text-align:left;word-break:normal;flex:none"><div id="vis"></div></div>';
  (area.oninput=()=>$('vis').textContent=fn(...campos.map((c,i)=>c[0]==='~'?$('f'+i).value.trim():Number($('f'+i).value))))();
}
function fracoes(){
  formulario([['Numerador A=1','Denominador A=2','Numerador B=1','Denominador B=3'],(a,b,c,d)=>`A + B = ${frac(a*d+c*b,b*d)}\nA − B = ${frac(a*d-c*b,b*d)}\nA × B = ${frac(a*c,b*d)}\nA ÷ B = ${frac(a*d,b*c)}`]);
}
function grafica(){
  area.innerHTML='<label class="linha">y =<input id="fx" value="x^2−4"></label><label class="linha">Zoom (±x)<input id="z" type="number" value="10"></label><canvas id="g" width="600" height="600" style="width:100%;border:3px solid var(--texto);flex:none"></canvas>';
  (area.oninput=()=>{
    const c=$('g').getContext('2d'),z=Math.abs($('z').value)||10,f=$('fx').value.replace(/-/g,'−').replace(/\*/g,'×').replace(/\//g,'÷').replace(/,/g,'.');
    const cor=getComputedStyle(document.body).color;
    c.clearRect(0,0,600,600);c.strokeStyle=cor;c.lineWidth=1;c.beginPath();c.moveTo(0,300);c.lineTo(600,300);c.moveTo(300,0);c.lineTo(300,600);c.stroke();
    c.lineWidth=5;c.beginPath();let solto=true;
    for(let p=0;p<=600;p+=2){
      const x=(p/300-1)*z,y=resolve(f.replace(/x/g,`(${x<0?'−':''}${Math.abs(x).toFixed(8)})`),false),q=300-y/z*300;
      if(!Number.isFinite(q)||q<-600||q>1200){solto=true;continue;}
      solto?c.moveTo(p,q):c.lineTo(p,q);solto=false;
    }
    c.stroke();
  })();
}
