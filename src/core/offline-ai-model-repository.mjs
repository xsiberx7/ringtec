/** Offline model repository boundary. Storage/network adapter is injected; core app stays independent. */
export const MODEL_REPOSITORY_STATES = Object.freeze(['IDLE','CHECKING','DOWNLOADING','VERIFYING','READY','ERROR','CANCELLED']);
const MAX_MODEL_BYTES = 1_500_000_000;
export function validateModelArtifactInfo(info) {
  if (!info || typeof info !== 'object') throw new TypeError('Model bilgisi gerekli.');
  if (typeof info.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(info.sha256)) throw new TypeError('SHA-256 bilgisi geçerli değil.');
  if (!Number.isSafeInteger(info.bytes) || info.bytes <= 0 || info.bytes > MAX_MODEL_BYTES) throw new RangeError('Model dosya boyutu sınır dışında.');
  if (typeof info.filename !== 'string' || !/^[a-zA-Z0-9._-]{1,120}$/.test(info.filename)) throw new TypeError('Dosya adı güvenli değil.');
  return Object.freeze({sha256:info.sha256.toLowerCase(),bytes:info.bytes,filename:info.filename});
}
export function createOfflineAiModelRepository(adapter) {
  if (!adapter || typeof adapter.hasSpace !== 'function' || typeof adapter.download !== 'function' || typeof adapter.verifySha256 !== 'function' || typeof adapter.atomicInstall !== 'function') throw new TypeError('Model depolama adapter sözleşmesi eksik.');
  let state='IDLE', busy=false, cancelRequested=false;
  const getState=()=>Object.freeze({state});
  async function prepare(info,onProgress=()=>{}) {
    const model=validateModelArtifactInfo(info);
    if(busy) throw new Error('Model hazırlama işlemi zaten sürüyor.');
    busy=true;cancelRequested=false;state='CHECKING';
    try {
      if(!(await adapter.hasSpace(model.bytes))) throw new Error('Model için yeterli boş depolama alanı yok.');
      if(cancelRequested){state='CANCELLED';return getState();}
      state='DOWNLOADING';
      const staged=await adapter.download(model,{onProgress:(loaded,total)=>onProgress({loaded:Number(loaded)||0,total:Number(total)||model.bytes}),isCancelled:()=>cancelRequested});
      if(cancelRequested){await adapter.discard?.(staged);state='CANCELLED';return getState();}
      state='VERIFYING';
      const valid=await adapter.verifySha256(staged,model.sha256);
      if(!valid){await adapter.discard?.(staged);throw new Error('Model SHA-256 doğrulaması başarısız.');}
      if(cancelRequested){await adapter.discard?.(staged);state='CANCELLED';return getState();}
      await adapter.atomicInstall(staged,model.filename);
      state='READY';return getState();
    }catch(error){state='ERROR';throw error;}
    finally{busy=false;}
  }
  function cancel(){if(busy)cancelRequested=true;return getState();}
  return Object.freeze({getState,prepare,cancel});
}
