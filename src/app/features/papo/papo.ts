import { Component, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import PAPO_DATA from '../../shared/data/papo.json';

interface Episodio {
  id: number;
  titulo: string;
  eixo: string;
  duracao: string;
  audioUrl: string | null;
  descricao: string;
  transcricao: string;
  fonte: string;
  revisadoEm?: string;
}

@Component({
  standalone: true,
  selector: 'app-papo',
  imports: [CommonModule, RouterModule],
  templateUrl: './papo.html',
})
export class PapoComponent implements OnDestroy {
  @ViewChild('audioEl') audioElRef?: ElementRef<HTMLAudioElement>;

  readonly episodios: Episodio[] = PAPO_DATA.episodios as Episodio[];
  readonly revisadoEm = PAPO_DATA.revisadoEm;

  episodioAtual: Episodio | null = null;
  tocando = false;
  velocidade = 1;
  mostrarTranscricao = false;
  progresso = 0;
  tempoAtual = 0;
  duracao = 0;

  private intervaloProgresso?: number;

  abrirEpisodio(ep: Episodio) {
    if (this.episodioAtual?.id !== ep.id) {
      this.pararAudio();
    }
    this.episodioAtual = ep;
    this.tocando = false;
    this.progresso = 0;
    this.tempoAtual = 0;
    this.mostrarTranscricao = false;
  }

  fechar() {
    this.pararAudio();
    this.episodioAtual = null;
  }

  togglePlay() {
    const audio = this.audioElRef?.nativeElement;
    if (!audio) return;
    if (this.tocando) {
      audio.pause();
    } else {
      audio.play();
    }
    this.tocando = !this.tocando;
  }

  pular(segundos: number) {
    const audio = this.audioElRef?.nativeElement;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.currentTime + segundos, audio.duration || 0));
  }

  alternarVelocidade() {
    this.velocidade = this.velocidade === 1 ? 1.25 : 1;
    const audio = this.audioElRef?.nativeElement;
    if (audio) audio.playbackRate = this.velocidade;
  }

  onTimeUpdate(event: Event) {
    const audio = event.target as HTMLAudioElement;
    this.tempoAtual = audio.currentTime;
    this.duracao = audio.duration || 0;
    this.progresso = this.duracao > 0 ? (audio.currentTime / audio.duration) * 100 : 0;
  }

  onEnded() {
    this.tocando = false;
    this.progresso = 100;
  }

  formatarTempo(segundos: number): string {
    if (!segundos || isNaN(segundos)) return '0:00';
    const m = Math.floor(segundos / 60);
    const s = Math.floor(segundos % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  private pararAudio() {
    const audio = this.audioElRef?.nativeElement;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    this.tocando = false;
  }

  ngOnDestroy() {
    this.pararAudio();
    if (this.intervaloProgresso) clearInterval(this.intervaloProgresso);
  }
}
