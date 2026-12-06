(function(){
  var card=document.querySelector('.card');if(!card)return;
  var rnd=function(n){return Math.floor(Math.random()*n)+1};
  function pop(e,t){e.textContent=t;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
  var d=document.getElementById('d');if(d)d.onclick=function(){pop(document.getElementById('o'),rnd(20))};
  var sB=document.getElementById('s'),sl=document.getElementById('sorteio');
  if(sB&&sl){var op=JSON.parse(sl.textContent);sB.onclick=function(){pop(document.getElementById('r'),op[rnd(op.length)-1])}}
  if(card.dataset.posse!=='1')return;
  var box=document.getElementById('posse'),id=(new URLSearchParams(location.search).get('id')||'').toUpperCase();
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
  function say(x){box.replaceChildren(el('p','',x))}
  function paint(b){if(!b.vida_max)return;document.getElementById('hp').hidden=false;
    document.getElementById('ht').textContent=b.vida+' / '+b.vida_max;
    document.getElementById('hf').style.width=Math.max(0,b.vida/b.vida_max*100)+'%'}
  var volta=card.dataset.cat+'/'+card.dataset.tipo+'.html?id='+id;
  async function carregar(){
    if(!id)return say('Modelo da peça. Escaneie a tag de um boneco para jogar.');
    if(!window.sb)return say('Banco não conectado: preencha assets/config.js (passos no supabase.sql).');
    var r=await sb.from('bonecos').select('id,vida,vida_max,dono').eq('id',id).maybeSingle();
    if(!r.data)return say('Tag desconhecida.');
    var b=r.data;paint(b);
    var u=(await sb.auth.getSession()).data.session,uid=u?u.user.id:null,nome='';
    if(b.dono){var p=await sb.from('perfis').select('nome').eq('id',b.dono).maybeSingle();nome=p.data?p.data.nome:'jogador'}
    box.replaceChildren();
    if(b.dono&&b.dono===uid){
      box.append(el('p','','Este boneco é seu.'));
      document.getElementById('ctl').hidden=false;
      document.querySelectorAll('[data-d]').forEach(function(bt){bt.onclick=async function(){
        var x=await sb.rpc('ajustar_vida',{p_id:id,p_delta:+bt.dataset.d});
        if(x.error)return say(x.error.message);b.vida=x.data;paint(b)}});
      var m=el('a','pill','Meus bonecos');m.href='../meus.html';
      var s=el('button','pill','Soltar boneco');s.onclick=async function(){
        if(confirm('Soltar este boneco? Outra pessoa poderá pegá-lo com o código da base.')){await sb.rpc('soltar_boneco',{p_id:id});location.reload()}};
      box.append(m,s);
    }else if(b.dono){box.append(el('p','','Dono: '+nome))}
    else if(!uid){box.append(el('p','','Boneco sem dono.'));var a=el('a','main','Entrar para pegar');a.href='../login.html?volta='+encodeURIComponent(volta);box.append(a)}
    else{
      box.append(el('p','','Boneco sem dono. Digite o código da base:'));
      var i=el('input','t');i.placeholder='Código';i.maxLength=6;
      var g=el('button','main','Pegar boneco');
      g.onclick=async function(){var x=await sb.rpc('pegar_boneco',{p_id:id,p_codigo:i.value});if(x.error)return say(x.error.message);location.reload()};
      box.append(i,el('br'),g);
    }
  }
  carregar();
})();
