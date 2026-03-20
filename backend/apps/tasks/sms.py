import requests
import base64
import os
import logging

logger = logging.getLogger(__name__)

def enviar_sms(telefone: str, mensagem: str) -> bool:
    try:
        SMS_URL     = os.environ.get('SMS_GATEWAY_URL')
        SMS_KEY     = os.environ.get('SMS_GATEWAY_KEY')
        PROVEDOR_ID = os.environ.get('SMS_PROVEDOR_ID')
        REMETENTE   = os.environ.get('SMS_REMETENTE', '')

        if not all([SMS_URL, SMS_KEY, PROVEDOR_ID]):
            logger.warning('SMS não configurado — variáveis em falta')
            return False

        credenciais = f"{SMS_KEY}:"
        credenciais_base64 = base64.b64encode(
            credenciais.encode('utf-8')
        ).decode('utf-8')

        cabecalhos = {
            'Authorization': f'Basic {credenciais_base64}',
            'Content-Type':  'application/json',
        }

        corpo = {
            'recipient':   telefone,   
            'content':     mensagem,    
            'provider_id': PROVEDOR_ID, 
        }

        if REMETENTE:
            corpo['sender'] = REMETENTE 

        print(f'Corpo: {corpo}')
        print(f'URL: {SMS_URL}/messages')

        resposta = requests.post(
            f'{SMS_URL}/messages',
            json=corpo,
            headers=cabecalhos,
            timeout=5
        )

        print(f'Status: {resposta.status_code}')
        print(f'Resposta: {resposta.text}')

        if resposta.ok:
            logger.info(f'SMS enviado para {telefone}')
            return True
        else:
            logger.error(f'SMS falhou: {resposta.status_code} — {resposta.text}')
            return False

    except requests.Timeout:
        logger.error('SMS timeout')
        return False
    except Exception as e:
        logger.error(f'Erro: {e}')
        return False