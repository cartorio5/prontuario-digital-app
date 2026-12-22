import {
  FRASE_DOCUMENTO,
  MUTATION_CRIAR_SANDBOX,
  arquivoPdfValido,
  chaveUtilizavel,
  documentoFicticio,
  emailDeTeste,
  redigir,
  mascararEmail,
  mascararTelefone,
  montarDryRunCenarioClinico,
  prepararCenarioClinicoLocal,
  signatarioEmail,
  signatariosDentistaPaciente,
  signatarioWhatsapp,
  telefoneBrasileiro,
  telefoneCelularBrasileiroE164,
} from '../scripts/autentique-poc/contrato';
import { pdfFicticio } from '../scripts/autentique-poc/pdf';

describe('prova Autentique sem rede', () => {
  test('recusa chave ausente, curta ou marcada como pública', () => {
    expect(chaveUtilizavel(undefined)).toBe(false);
    expect(chaveUtilizavel('curta')).toBe(false);
    expect(chaveUtilizavel('EXPO_PUBLIC_AUTENTIQUE_API_KEY_LONGA')).toBe(false);
    expect(chaveUtilizavel('chave com espaco invalida demais')).toBe(false);
  });

  test('aceita e-mail de teste e recusa telefone malformado', () => {
    expect(emailDeTeste('dentista.teste@example.com')).toBe('dentista.teste@example.com');
    expect(emailDeTeste('sem-arroba')).toBeNull();
    expect(telefoneBrasileiro('11987654321')).toBe('+5511987654321');
    expect(telefoneBrasileiro('+55 (11) 98765-4321')).toBe('+5511987654321');
    expect(telefoneBrasileiro('123')).toBeNull();
  });

  test('monta signatários fictícios sem completar dados faltantes', () => {
    expect(signatarioEmail('dentista.teste@example.com')).toMatchObject({
      action: 'SIGN',
      delivery_method: 'DELIVERY_METHOD_EMAIL',
    });
    expect(signatarioEmail('')).toBe('email-invalido');
    expect(signatarioWhatsapp('abc')).toBe('telefone-invalido');
    expect(signatarioWhatsapp('11999998888')).toMatchObject({
      delivery_method: 'DELIVERY_METHOD_WHATSAPP',
      phone: '+5511999998888',
    });
  });

  test('rejeita fixo de 10 dígitos nacionais para WhatsApp (lacuna que falhava na API)', () => {
    const fixoDdd88 = '8898765475';
    expect(telefoneBrasileiro(fixoDdd88)).toBe('+558898765475');
    expect(telefoneCelularBrasileiroE164(fixoDdd88)).toBeNull();
    expect(signatarioWhatsapp(fixoDdd88)).toBe('telefone-invalido');
    expect(telefoneCelularBrasileiroE164('11987654321')).toBe('+5511987654321');
  });

  test('gera PDF fictício e mantém a mutation em sandbox', () => {
    const arquivo = pdfFicticio();
    expect(arquivoPdfValido(arquivo)).toBe(true);
    expect(arquivoPdfValido(new Uint8Array([1, 2, 3]))).toBe(false);
    expect(new TextDecoder().decode(arquivo)).toContain('DOCUMENTO FICT');
    expect(documentoFicticio().name).toBe(FRASE_DOCUMENTO);
    expect(MUTATION_CRIAR_SANDBOX).toContain('sandbox: true');
    expect(MUTATION_CRIAR_SANDBOX).not.toContain('sandbox: false');
  });

  test('redige a chave se ela aparecer numa resposta', () => {
    const chave = 'chave-de-teste-com-vinte-chars';
    expect(redigir(`falha ${chave} fim`, chave)).toBe('falha [redigido] fim');
  });

  test('mascara e-mail e monta fluxo dentista + paciente', () => {
    expect(mascararEmail('dentista.teste@example.com')).toBe('de***@example.com');
    expect(mascararTelefone('+5511987654321')).toBe('+55 (11) *****-21');
    expect(signatariosDentistaPaciente('dentista.teste@example.com', '11987654321')).toEqual([
      expect.objectContaining({ delivery_method: 'DELIVERY_METHOD_EMAIL' }),
      expect.objectContaining({ delivery_method: 'DELIVERY_METHOD_WHATSAPP', phone: '+5511987654321' }),
    ]);
    const cenario = prepararCenarioClinicoLocal(
      'dentista.teste@example.com',
      '11987654321',
      'dentista.teste@example.com',
    );
    expect(cenario).toMatchObject({
      identidades_distintas: true,
      assinaturas_previstas_payload: 2,
      assinaturas_possiveis_com_titular: 2,
    });
    const dry = montarDryRunCenarioClinico(
      'dentista.teste@example.com',
      '11987654321',
      pdfFicticio(),
    );
    expect(dry).toMatchObject({
      dry_run: true,
      rede: false,
      pdf_valido: true,
    });
    if (typeof dry !== 'string') {
      expect(dry.signatarios_payload).toHaveLength(2);
    }
  });
});
