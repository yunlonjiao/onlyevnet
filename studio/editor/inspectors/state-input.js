import {patchFieldCommand,replaceStateCommand} from '../../shared/project-commands.js';
import {bindStudioField} from '/studio/editor/studio-field.js';
import {cleanValue} from '/studio/editor/studio-text-utils.js';

/* Wires an inspector input to the project store and the live preview patch. */
export function createInspectorStateInput({checkpoint,setDeep,send}){
  return function bindInspectorStateInput(input,path,{clean=false,number=false}={}){
    return bindStudioField(input,{
      path,checkpoint,
      parseValue:number?Number:undefined,
      cleanValue:clean?cleanValue:undefined,
      update:(field,value)=>{setDeep(field,value);send(patchFieldCommand(field,value))}
    });
  };
}
