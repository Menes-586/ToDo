# Todo App + Docker + Azure App Service

Bu proje, basit bir `Todo` uygulamasını önce localde Docker ile çalıştırmak, sonra Azure App Service'e deploy etmek için hazırlandı.

## 1) Local geliştirme (Docker olmadan)

```bash
npm install
npm run dev
```

Tarayıcı: `http://localhost:8080`

## 2) Local Docker ile çalıştırma

```bash
docker build -t todo-app:local .
docker run --rm -p 8080:8080 --name todo-app todo-app:local
```

Tarayıcı: `http://localhost:8080`

## 3) Docker Hub'a push (adım adım)

### 3.1 Docker Hub hesabına giriş

```bash
docker login
```

### 3.2 Image build et

```bash
docker build -t todo-app:local .
```

### 3.3 Docker Hub formatında tag ver

```bash
docker tag todo-app:local <dockerhub-kullanici-adi>/todo-app:v1
```

Örnek:

```bash
docker tag todo-app:local menes/todo-app:v1
```

### 3.4 Push et

```bash
docker push <dockerhub-kullanici-adi>/todo-app:v1
```

Örnek:

```bash
docker push menes/todo-app:v1
```

### 3.5 Push edilen image ile local test

```bash
docker run --rm -p 8080:8080 --name todo-app menes/todo-app:v1
```

## 3.6 Tek komutla push için script

Bu repo içinde hazır script var:

```bash
chmod +x scripts/push_dockerhub.sh
./scripts/push_dockerhub.sh <dockerhub-kullanici-adi> [image-adi] [tag]
```

Örnek:

```bash
./scripts/push_dockerhub.sh menes todo-app v1
```

Script şunları yapar:
- `docker login` kontrolü
- `docker build`
- `docker tag`
- `docker push`

## 3.7 Tek komutla local container çalıştırma scripti

```bash
chmod +x scripts/run_local_container.sh
./scripts/run_local_container.sh [image] [container-name] [port]
```

Örnek:

```bash
./scripts/run_local_container.sh todo-app:local todo-app 8080
```

## 4) Azure için container image push

> Azure CLI ile giriş yap:

```bash
az login
```

### Kaynaklar (örnek)

```bash
az group create --name rg-todo-app --location westeurope
az acr create --resource-group rg-todo-app --name acrtododemo12345 --sku Basic
az acr login --name acrtododemo12345
```

### Image tag + push

```bash
docker tag todo-app:local acrtododemo12345.azurecr.io/todo-app:v1
docker push acrtododemo12345.azurecr.io/todo-app:v1
```

## 5) Azure App Service (Linux, custom container)

```bash
az appservice plan create \
  --name plan-todo-app \
  --resource-group rg-todo-app \
  --is-linux \
  --sku B1

az webapp create \
  --resource-group rg-todo-app \
  --plan plan-todo-app \
  --name todo-app-unique-name-12345 \
  --deployment-container-image-name acrtododemo12345.azurecr.io/todo-app:v1
```

### ACR pull izni ver

```bash
ACR_ID=$(az acr show --name acrtododemo12345 --query id -o tsv)
PRINCIPAL_ID=$(az webapp identity assign --resource-group rg-todo-app --name todo-app-unique-name-12345 --query principalId -o tsv)
az role assignment create --assignee $PRINCIPAL_ID --scope $ACR_ID --role AcrPull
```

### App Service container ayarı

```bash
az webapp config appsettings set \
  --resource-group rg-todo-app \
  --name todo-app-unique-name-12345 \
  --settings WEBSITES_PORT=8080
```

## 6) Yeni versiyon deploy

```bash
docker build -t todo-app:local .
docker tag todo-app:local acrtododemo12345.azurecr.io/todo-app:v2
docker push acrtododemo12345.azurecr.io/todo-app:v2

az webapp config container set \
  --name todo-app-unique-name-12345 \
  --resource-group rg-todo-app \
  --container-image-name acrtododemo12345.azurecr.io/todo-app:v2

az webapp restart --name todo-app-unique-name-12345 --resource-group rg-todo-app
```
