import { useEffect, useRef, useState } from 'react'
import { BLACK, FIM_DE_ANO } from '../dados/conteudo.js'
import { Celular, FOTOS } from '../componentes/Aparelhos.jsx'
import { Icone } from '../componentes/Icone.jsx'
import { BotaoConversa } from '../componentes/Topo.jsx'
import { useRevela } from '../lib/rolagem.js'

// Black Friday: o vídeo toca sozinho, sem som, quando entra na tela (desperta a curiosidade de quem rola)
// e pausa quando sai. Um toque liga o som e volta para o começo.
function VideoPromo() {
  const video = useRef(null)
  const [mudo, setMudo] = useState(true)
  const [tocando, setTocando] = useState(false)
  const barra = useRef(null)
  // Barra laranja estilo VSL: anda rápido no começo e desacelera perto do fim,
  // dando a sensação de que o vídeo é curto e já está acabando.
  useEffect(() => {
    let quadro
    const desenhar = () => {
      const v = video.current
      if (v && barra.current && v.duration) {
        const x = Math.min(v.currentTime / v.duration, 1)
        const p = 1 - Math.pow(1 - x, 2.2)
        barra.current.style.transform = `scaleX(${p})`
      }
      quadro = requestAnimationFrame(desenhar)
    }
    if (tocando) quadro = requestAnimationFrame(desenhar)
    return () => cancelAnimationFrame(quadro)
  }, [tocando])
  useEffect(() => {
    const v = video.current
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !calmo) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.3 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  const alternarSom = () => {
    const v = video.current
    if (mudo) { v.muted = false; v.currentTime = 0; v.play().catch(() => {}); setMudo(false) }
    else { v.muted = true; setMudo(true) }
  }
  return (
    <div className="black__video">
      <Celular className="black__celular" semBarra escuro>
        <video ref={video} className="black__tela" src={BLACK.video} poster={BLACK.capa} muted loop playsInline preload="metadata"
          onPlay={() => setTocando(true)} onPause={() => setTocando(false)} aria-label="Vídeo da promoção: garrafa de brinde na compra de qualquer celular" />
        <button className={`black__som ${mudo ? '' : 'ligado'}`} onClick={alternarSom} aria-label={mudo ? 'Ouvir o vídeo' : 'Tirar o som'}>
          <Icone nome={mudo ? 'mudo' : 'som'} />
          <span>{mudo ? 'Toque para ouvir' : 'Som ligado'}</span>
        </button>
        {!tocando && mudo && <span className="black__play" aria-hidden="true"><Icone nome="play" /></span>}
        <span className="black__progresso" aria-hidden="true"><i ref={barra} /></span>
      </Celular>
      <span className="black__fita" aria-hidden="true">BLACK FRIDAY</span>
    </div>
  )
}

export const blackAtiva = () => Date.now() < new Date(BLACK.ate).getTime()
export const fimDeAnoAtiva = () => {
  const agora = Date.now()
  return agora >= new Date(FIM_DE_ANO.de).getTime() && agora < new Date(FIM_DE_ANO.ate).getTime()
}

// Uma promoção por vez, logo depois da abertura: Black Friday até 30/11, fim de ano de 1º/12 a 6/1
export function BlackFriday() {
  if (blackAtiva()) return <SecaoBlack />
  if (fimDeAnoAtiva()) return <SecaoFimDeAno />
  return null
}

/* ---------- Fim de ano: celular com foto + parcela do iPhone 18 Pro Max em destaque ---------- */
function SecaoFimDeAno() {
  const ref = useRevela()
  const F = FIM_DE_ANO
  return (
    <section className="black black--fim container" id="promocao" ref={ref} data-fundo-escuro aria-labelledby="fim-titulo">
      <div className="black__cartao">
        <div className="black__texto">
          <p className="black__rotulo" data-revela><i />{F.rotulo}</p>
          <h2 id="fim-titulo" className="titulo titulo--display">
            <span className="linha-mascara"><span style={{ '--i': 0 }}>{F.titulo[0]}</span></span>
            <span className="linha-mascara"><span style={{ '--i': 1 }} className="black__destaque">{F.titulo[1]}</span></span>
          </h2>
          <p className="texto" data-revela style={{ '--i': 2 }}>{F.texto}</p>
        </div>
        <div className="black__palco" data-revela style={{ '--i': 2 }}>
          <div className="black__video">
            <Celular className="black__celular" semBarra escuro>
              {F.foto
                ? <img className="black__tela" src={F.foto} alt="" decoding="async" />
                : <div className="fim__tela"><img src={FOTOS.bordo} alt="" decoding="async" /></div>}
            </Celular>
            <span className="black__fita fim__fita" aria-hidden="true">FIM DE ANO</span>
          </div>
        </div>
        <div className="black__oferta">
          <div className="fim__preco" data-revela style={{ '--i': 3 }}>
            <small>{F.modelo} por</small>
            <span className="fim__dia"><b>menos de</b><strong><i>R$</i>{F.porDia.slice(3)}<span>/dia</span></strong></span>
            <em className="fim__parcela">ou <b>{F.vezes} de {F.valor}</b> {F.nota}</em>
          </div>
          <ul className="black__brindes fim__vantagens">
            {F.vantagens.map((v, i) => (
              <li key={v.titulo} data-revela style={{ '--i': i + 4 }}>
                <span className="black__icone"><Icone nome={v.icone} /></span>
                <span><b>{v.titulo}</b><small>{v.texto}</small></span>
              </li>
            ))}
          </ul>
          <div data-revela style={{ '--i': 7 }}><BotaoConversa grande texto={F.cta} mensagem={F.mensagem} /></div>
        </div>
      </div>
    </section>
  )
}

function SecaoBlack() {
  const ref = useRevela()
  return (
    <section className="black container" id="promocao" ref={ref} data-fundo-escuro aria-labelledby="black-titulo">
      <div className="black__cartao">
        <div className="black__texto">
          <p className="black__rotulo" data-revela><i />{BLACK.rotulo}</p>
          <h2 id="black-titulo" className="titulo titulo--display">
            <span className="linha-mascara"><span style={{ '--i': 0 }}>{BLACK.titulo[0]}</span></span>
            <span className="linha-mascara"><span style={{ '--i': 1 }} className="black__destaque">{BLACK.titulo[1]}</span></span>
          </h2>
          <p className="texto" data-revela style={{ '--i': 2 }}>{BLACK.texto}</p>
        </div>
        <div className="black__palco" data-revela style={{ '--i': 2 }}><VideoPromo /></div>
        <div className="black__oferta">
          <ul className="black__brindes">
            {BLACK.brindes.map((b, i) => (
              <li key={b.titulo} className={b.destaque ? 'destaque' : ''} data-revela style={{ '--i': i + 3 }}>
                <span className="black__icone"><Icone nome={b.icone} /></span>
                <span><b>{b.titulo}</b><small>{b.texto}</small></span>
                {b.destaque && <em>Especial</em>}
              </li>
            ))}
          </ul>
          <div data-revela style={{ '--i': 7 }}><BotaoConversa grande texto={BLACK.cta} mensagem={BLACK.mensagem} /></div>
        </div>
      </div>
    </section>
  )
}
