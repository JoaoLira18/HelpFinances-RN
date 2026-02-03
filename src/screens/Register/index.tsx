import { yupResolver } from '@hookform/resolvers/yup';
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Alert, BackHandler, Keyboard, Modal, TouchableWithoutFeedback } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Yup from 'yup';

import { useNavigation } from "@react-navigation/native";
import { useForm } from "react-hook-form";

import uuid from 'react-native-uuid';
import { Button } from "../../components/Form/Button";
import { CategorySelectButton } from "../../components/Form/CategorySelectButton";
import { InputForm } from "../../components/Form/InputForm";
import { TransactionTypeButton } from "../../components/Form/TransactionTypeButton";
import { CategorySelect } from "../CategorySelect";

import theme from "@/src/global/styles/theme";
import {
    Container,
    Fields,
    Form,
    Header,
    Title,
    TransactionTypes,
} from "./styles";

interface FormData {
    [name: string]: any;
    [amount: number]: any;
}

const schema = Yup.object().shape({
    name: Yup
        .string()
        .required('A desçricão é obrigatória'),
    amount: Yup
        .number()
        .required("O preço é obrigatório")
        .typeError('Informe um valor numérico')
        .positive('O valor não pode ser negativo')
});

export function Register() {

    const insets = useSafeAreaInsets();
    const [transactionType, setTransactionType] = useState('negative')
    const [categoryModalOpen, setCategoryModalOpen] = useState(false)
    // const { user } = useAuth()

    const [category, setCategory] = useState({
        key: 'category',
        name: 'Categoria',
    })

    const navigation = useNavigation()

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(schema)
    });

    function handleTransactionTypeSelect(type: 'positive' | 'negative') {
        category.key != 'category' && setCategory({
            key: 'category',
            name: 'Categoria',
        })
        setTransactionType(type)
    }

    function handleOpenSelectCategoryModal() {
        setCategoryModalOpen(true);
    }

    function handleCloseSelectCategoryModal() {
        setCategoryModalOpen(false);
    }

    const saveTransaction = async (newTransaction: {}) => {
        try {
            const dataKey = `@gofinances:transactions_user`
            const data = await AsyncStorage.getItem(dataKey)
            const currentData = data ? JSON.parse(data) : []

            const dataFormatted = [
                ...currentData,
                newTransaction
            ]

            await AsyncStorage.setItem(dataKey, JSON.stringify(dataFormatted))

            reset()
            setTransactionType('negative')
            setCategory({
                key: 'category',
                name: 'Categoria',
            })

            navigation.navigate("Dasboard")

        } catch (error) {
            console.log(error)
            Alert.alert("Nao foi possivel salvar")
        }
    }

    async function handleRegister(form: FormData) {

        if (!transactionType) {
            return Alert.alert("Selecione o tipo da transação")
        }

        if (category.key === 'category') {
            return Alert.alert("Selecione a categoria")
        }

        const newTransaction = {
            id: String(uuid.v4()),
            name: form.name,
            amount: form.amount,
            type: transactionType,
            category: category.key,
            date: new Date()
        }

        saveTransaction(newTransaction)
    }

    useEffect(() => {
        if (!categoryModalOpen) return;

        const sub = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                setCategoryModalOpen(false);
                return true;
            }
        );

        return () => sub.remove();
    }, [categoryModalOpen]);

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} >
            <Container>

                <Header style={{ paddingTop: insets.top}}>
                    <Title>Cadastro</Title>
                </Header>

                <Form>
                    <Fields>
                        <InputForm
                            name="name"
                            control={control}
                            autoCorrect={false}
                            placeholder="Descrição"
                            autoCapitalize="sentences"
                            placeholderTextColor={theme.colors.text}
                            error={errors.name && errors.name.message}
                        />

                        <InputForm
                            control={control}
                            name="amount"
                            placeholder="Preco"
                            keyboardType="numeric"
                            placeholderTextColor={theme.colors.text}
                            error={errors.amount && errors.amount.message}
                        />

                        <TransactionTypes>

                            <TransactionTypeButton
                                type="up"
                                title="Entrada"
                                onPress={() => handleTransactionTypeSelect('positive')}
                                isActive={transactionType === 'positive'}
                            />

                            <TransactionTypeButton
                                type="down"
                                title="Saída"
                                onPress={() => handleTransactionTypeSelect('negative')}
                                isActive={transactionType === 'negative'}
                            />
                        </TransactionTypes>

                        <CategorySelectButton
                            testID="button-category"
                            title={category.name}
                            onPress={handleOpenSelectCategoryModal}
                        />

                    </Fields>

                    <Button title="Enviar" onPress={handleSubmit(handleRegister)} />
                </Form>

                <Modal testID="modal-category" visible={categoryModalOpen} >
                    <CategorySelect
                        category={category}
                        setCategory={setCategory}
                        transactionType={transactionType}
                        closeSelectCategory={handleCloseSelectCategoryModal}
                    />
                </Modal>

            </Container>
        </TouchableWithoutFeedback>
    )
}