import Ajv from "ajv";

const ajv = new Ajv({strict: false})

export function validatorSchema<T>( data: T, schema: object){
    const validator = ajv.compile(schema);
    const valid = validator(data);

    if(!valid) {
        throw new Error('Erro ao validar schema!' + JSON.stringify(validator.errors, null, 2));
    }

    return true;
}