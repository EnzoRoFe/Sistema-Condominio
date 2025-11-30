# Scripts de Inicialização

## Criar Usuário Administrador

Execute o script para criar o primeiro usuário administrador do sistema:

```bash
# Via Docker
docker exec -it login-service python scripts/create_admin.py

# Ou localmente (com ambiente virtual ativado)
python scripts/create_admin.py
```

### Credenciais Padrão

Após executar o script, você poderá fazer login com:

- **Usuário**: `admin`
- **Senha**: `admin123`

⚠️ **IMPORTANTE**: Altere a senha após o primeiro login!






