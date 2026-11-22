import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import UBS_DATA from '../../shared/data/ubs-caucaia.json';

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export interface Ubs {
  nome: string;
  endereco: string;
  telefone: string | null;
  horario: string;
  lat: number;
  lon: number;
}

export interface RegiaoUbs {
  regiao: string;
  unidades: Ubs[];
}

@Component({
  standalone: true,
  selector: 'app-duvidas-ubs',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './duvidas-ubs.html',
})
export class DuvidasUbsComponent implements AfterViewInit, OnDestroy {

  cep = '';
  buscando = false;
  erroCep = '';
  avisoForaCaucaia = false;
  avisoGeocodeFalhou = false;

  ubsNome = localStorage.getItem('ubs_nome') || '';
  ubsEndereco = localStorage.getItem('ubs_endereco') || '';
  ubsMapsUrl = localStorage.getItem('ubs_maps_url') || '';
  ubsEncontrada = !!this.ubsNome;
  ubsHorario = '';
  ubsTelefone: string | null = null;

  readonly verificadoEm = UBS_DATA.verificadoEm;
  readonly fonteDados = UBS_DATA.fonte;

  private mapa: L.Map | null = null;
  private marcadorUbs: L.Marker | null = null;
  private circuloCep: L.Circle | null = null;
  private marcadoresFixos: L.Marker[] = [];

  private readonly LAT_PADRAO = -3.7329;
  private readonly LON_PADRAO = -38.6534;

  regioes: RegiaoUbs[] = UBS_DATA.regioes as RegiaoUbs[];

  get todasUnidades(): Ubs[] {
    return this.regioes.flatMap(r => r.unidades);
  }

  ngAfterViewInit() {
    this.inicializarMapa();
  }

  ngOnDestroy() {
    this.mapa?.remove();
  }

  private inicializarMapa() {
    const el = document.getElementById('mapa-ubs');
    if (!el) return;

    const coords = localStorage.getItem('ubs_coords');

    if (coords) {
      const [lat, lon] = coords.split(',').map(Number);
      this.criarMapa(lat, lon, 13);
      this.adicionarMarcadorUbs(lat, lon);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => this.criarMapa(pos.coords.latitude, pos.coords.longitude, 13),
        () => this.criarMapa(this.LAT_PADRAO, this.LON_PADRAO, 12),
        { timeout: 5000 }
      );
    } else {
      this.criarMapa(this.LAT_PADRAO, this.LON_PADRAO, 12);
    }
  }

  private criarMapa(lat: number, lon: number, zoom: number) {
    const el = document.getElementById('mapa-ubs');
    if (!el || this.mapa) return;

    this.mapa = L.map(el, { zoomControl: true, attributionControl: true })
      .setView([lat, lon], zoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(this.mapa);

    this.adicionarMarcadoresFixos();
  }

  private adicionarMarcadoresFixos() {
    if (!this.mapa) return;

    for (const ubs of this.todasUnidades) {
      const m = L.marker([ubs.lat, ubs.lon], { icon: markerIcon })
        .addTo(this.mapa)
        .bindPopup(
          `<b style="font-size:13px">${ubs.nome}</b>` +
          `<br><span style="font-size:11px;color:#555">${ubs.endereco}</span>` +
          (ubs.horario ? `<br><span style="font-size:11px;color:#555">${ubs.horario}</span>` : '')
        );
      this.marcadoresFixos.push(m);
    }
  }

  private adicionarMarcadorUbs(lat: number, lon: number) {
    if (!this.mapa) return;

    this.marcadorUbs?.remove();
    this.marcadorUbs = L.marker([lat, lon], { icon: markerIcon })
      .addTo(this.mapa)
      .bindPopup(`<b>${this.ubsNome || 'UBS'}</b><br><span style="font-size:12px">${this.ubsEndereco}</span>`)
      .openPopup();
  }

  focarUbs(ubs: Ubs) {
    if (!this.mapa) return;
    this.mapa.setView([ubs.lat, ubs.lon], 16);
    const idx = this.todasUnidades.indexOf(ubs);
    if (idx >= 0 && this.marcadoresFixos[idx]) {
      this.marcadoresFixos[idx].openPopup();
    }
  }

  async buscarUbsPorCep() {
    const cepLimpo = this.cep.replace(/\D/g, '');
    if (cepLimpo.length !== 8) {
      this.erroCep = 'Informe um CEP válido com 8 dígitos.';
      return;
    }

    this.erroCep = '';
    this.avisoForaCaucaia = false;
    this.avisoGeocodeFalhou = false;
    this.buscando = true;

    try {
      const viaCepRes = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dadosCep = await viaCepRes.json();

      if (dadosCep.erro) {
        this.erroCep = 'CEP não encontrado. Verifique e tente novamente.';
        return;
      }

      const localidade: string = dadosCep.localidade || '';
      if (localidade.trim().toLowerCase() !== 'caucaia') {
        this.avisoForaCaucaia = true;
      }

      const enderecoQuery = [dadosCep.logradouro, dadosCep.bairro, dadosCep.localidade, dadosCep.uf]
        .filter(Boolean).join(', ');

      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(enderecoQuery)}&format=json&limit=1`,
        { headers: { 'Accept-Language': 'pt-BR' } }
      );
      const nomData = await nomRes.json();

      let origemLat = this.LAT_PADRAO;
      let origemLon = this.LON_PADRAO;

      if (nomData.length > 0) {
        origemLat = parseFloat(nomData[0].lat);
        origemLon = parseFloat(nomData[0].lon);
      } else {
        this.avisoGeocodeFalhou = true;
      }

      let ubsMaisProxima = this.todasUnidades[0];
      let menorDistancia = Infinity;
      for (const u of this.todasUnidades) {
        const d = Math.hypot(u.lat - origemLat, u.lon - origemLon);
        if (d < menorDistancia) { menorDistancia = d; ubsMaisProxima = u; }
      }

      this.ubsNome = ubsMaisProxima.nome;
      this.ubsEndereco = ubsMaisProxima.endereco;
      this.ubsHorario = ubsMaisProxima.horario;
      this.ubsTelefone = ubsMaisProxima.telefone ?? null;
      this.ubsMapsUrl = `https://www.google.com/maps/search/?api=1&query=${ubsMaisProxima.lat},${ubsMaisProxima.lon}`;
      this.ubsEncontrada = true;

      localStorage.setItem('ubs_nome', this.ubsNome);
      localStorage.setItem('ubs_endereco', this.ubsEndereco);
      localStorage.setItem('ubs_coords', `${ubsMaisProxima.lat},${ubsMaisProxima.lon}`);
      localStorage.setItem('ubs_maps_url', this.ubsMapsUrl);

      this.circuloCep?.remove();
      this.adicionarMarcadorUbs(ubsMaisProxima.lat, ubsMaisProxima.lon);

      if (this.mapa) {
        this.circuloCep = L.circle([origemLat, origemLon], {
          radius: 100,
          color: '#0e7490',
          fillColor: '#a5f3fc',
          fillOpacity: 0.4,
          weight: 2,
        }).addTo(this.mapa).bindPopup('Sua localização (CEP)');

        const bounds = L.latLngBounds([[ubsMaisProxima.lat, ubsMaisProxima.lon], [origemLat, origemLon]]);
        this.mapa.fitBounds(bounds, { padding: [50, 50] });
      }

    } catch {
      this.erroCep = 'Erro ao buscar. Verifique sua conexão e tente novamente.';
    } finally {
      this.buscando = false;
    }
  }

  verNoMaps() {
    const url = this.ubsMapsUrl
      || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(this.ubsNome + ' ' + this.ubsEndereco)}`;
    window.open(url, '_blank');
  }

  ligar(ubs: Ubs) {
    if (ubs.telefone) {
      window.location.href = `tel:${ubs.telefone}`;
    }
  }

  abrirRota(ubs: Ubs) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${ubs.lat},${ubs.lon}`, '_blank');
  }

  definirMinhaUbs(ubs: Ubs) {
    this.ubsNome = ubs.nome;
    this.ubsEndereco = ubs.endereco;
    this.ubsHorario = ubs.horario;
    this.ubsTelefone = ubs.telefone ?? null;
    this.ubsMapsUrl = `https://www.google.com/maps/search/?api=1&query=${ubs.lat},${ubs.lon}`;
    this.ubsEncontrada = true;

    localStorage.setItem('ubs_nome', ubs.nome);
    localStorage.setItem('ubs_endereco', ubs.endereco);
    localStorage.setItem('ubs_coords', `${ubs.lat},${ubs.lon}`);
    localStorage.setItem('ubs_maps_url', this.ubsMapsUrl);

    this.adicionarMarcadorUbs(ubs.lat, ubs.lon);
    if (this.mapa) {
      this.mapa.setView([ubs.lat, ubs.lon], 16);
    }
    document.querySelector('.min-h-screen')?.scrollIntoView({ behavior: 'smooth' });
  }
}
