# happydemo Application

This is a React application developed using NX MonoRepo Framework.

Run the following command to run the happydemo

```bash
npm install
npm run happydemo
```
Run the following command to create component

```bash
nx g component Div --project=ui-components --dry-run
```

Run the following command to create screen

```bash
npx nx g component authRoute --project=happydemo --directory=app/containers/auth-scree --dry-run
```

Run the following command to create javascript library

```bash
npx nx g @nx/js:lib libs/api-sdk --dry-run
```


# for create build

 npm run build-happydemo