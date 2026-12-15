import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

interface Tarefa {
  num: number;
  descricao: string;
  onde: string;
}

@Component({
  standalone: true,
  selector: 'app-roteiro',
  imports: [RouterModule],
  templateUrl: './roteiro.html',
})
export class RoteiroComponent {
  tarefas: Tarefa[] = [
    { num: 1,  descricao: 'Entre no app pelo botão "Entrar no modo de demonstração" e escolha o perfil "João".', onde: 'Acesso' },
    { num: 2,  descricao: 'Na tela Início, leia os alertas do dia e abra um deles.', onde: 'Início' },
    { num: 3,  descricao: 'Em Meu Acompanhamento, veja quais itens estão atrasados e registre que fez um deles, informando a data.', onde: 'Meu Acompanhamento' },
    { num: 4,  descricao: 'Registre uma medida de pressão arterial (por exemplo, 150 por 85) e leia a orientação que o app dá.', onde: 'Meu Acompanhamento' },
    { num: 5,  descricao: 'Abra a tela Vacinas e confira quais vacinas aparecem para esse perfil.', onde: 'Meu Acompanhamento' },
    { num: 6,  descricao: 'Em Conteúdo, abra uma série de Cards e responda ao Quiz "Você Sabia?".', onde: 'Conteúdo' },
    { num: 7,  descricao: 'Ouça um episódio do Papo de Homem.', onde: 'Conteúdo' },
    { num: 8,  descricao: 'Em Minha UBS, encontre a UBS de referência e leia "Como usar a UBS".', onde: 'Minha UBS' },
    { num: 9,  descricao: 'Pergunte ao Chico: "Como eu posso parar de fumar?" e leia a resposta.', onde: 'Início › Chat' },
    { num: 10, descricao: 'Em Perfil, veja seus pontos e suas conquistas.', onde: 'Perfil' },
    { num: 11, descricao: 'Saia, entre no modo de demonstração com o perfil "Enfermeira" e abra o Painel da Enfermeira. Veja os usuários por categoria de risco.', onde: 'Acesso › Painel' },
  ];
}
