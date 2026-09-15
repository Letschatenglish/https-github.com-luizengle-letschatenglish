import {mountRoundLab} from './round-lab.js?v=20260912-1';
document.querySelectorAll('[data-mixed-hub]').forEach(root=>{
 const details=root.closest('details');let dispose;
 details.addEventListener('toggle',()=>{if(details.open){dispose=mountRoundLab(root,root.dataset.mixedHub);}else{dispose?.();dispose=null;root.replaceChildren();}});
});
