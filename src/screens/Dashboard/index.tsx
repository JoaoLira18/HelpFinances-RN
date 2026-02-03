
import React, { useCallback, useEffect, useState } from "react";
/* import { GestureHandlerRootView } from "react-native-gesture-handler"; */
import { useFocusEffect } from "@react-navigation/native";
import { ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AsyncStorage from "@react-native-async-storage/async-storage";
import moment from "moment";
import { useTheme } from "styled-components";
import { HighlightCard } from "../../components/HighlightCard";
import { TransactionCard, TransactionCardProps } from '../../components/TransactionCard/index';

import { useAuth } from "../../hooks/auth";
import {
    Container,
    EmptyList,
    Header,
    HighlightCards,
    LoadContainer,
    Title,
    TransactionList,
    Transactions
} from "./styles";

export interface DataListProps extends TransactionCardProps { }

interface highLightProps {
    amount: string;
    lastTransaction: string,
}

interface highLightData {
    entries: highLightProps,
    spent: highLightProps,
    total: highLightProps
}

export function Dashboard() {

    const insets = useSafeAreaInsets();

    const [isLoading, setIsLoading] = useState(true)
    const [transaction, setTransaction] = useState<DataListProps[]>([]);
    const [highLightData, setHighLightData] = useState<highLightData>({} as highLightData);

    const theme = useTheme()
    const { signOut, user } = useAuth()

    function getLastTransactionDate(
        collection: DataListProps[],
        type: 'positive' | 'negative'
    ) {
        const collectionFiltered = collection
            .filter(transaction => transaction.type === type)

        if (collectionFiltered.length === 0) {
            return 0
        }

        const lastTransaction = new Date(Math.max.apply(Math, collectionFiltered
            .map(transaction => new Date(transaction.date).getTime())))


        return `${lastTransaction.getDate()} de ${lastTransaction.toLocaleDateString('pt-br', { month: 'long' })}`
    }

    const deleteTransaction = (itemId: string) => {
        confirmDelete(() => {
            const newData = transaction.filter((item) => item.id !== itemId).map((item) => {
                if (item.id == itemId) return
                return {
                    id: item.id,
                    type: item.type,
                    name: item.name,
                    amount: brlToNumber(item.amount),
                    category: item.category,
                    date: parseBRDate(item.date)
                }
            })
            saveTransactions(newData.reverse())
            loadTransactions()
        });
    }

    const brlToNumber = (value: string): number => {
        return Number(
            value
                .replace(/\s/g, '')      // remove spaces
                .replace('R$', '')       // remove currency
                .replace(/\./g, '')      // remove thousand separators
                .replace(',', '.')       // convert decimal separator
        );
    }

    function parseBRDate(date: string): Date {
        const [day, month, year] = date.split('/').map(Number);
        return new Date(year, month - 1, day);
    }

    const saveTransactions = async (newTransaction: any) => {
        try {
            const dataKey = `@gofinances:transactions_user`
            await AsyncStorage.setItem(dataKey, JSON.stringify(newTransaction))
        } catch (error) {
            console.log(error)
            Alert.alert("Nao foi possível deletar")
        }
    }

    const confirmDelete = (onConfirm: () => void) => {
        Alert.alert(
            'Deletar item',
            'Você tem certeza que deseja deletar o item ?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Deletar',
                    style: 'destructive',
                    onPress: onConfirm,
                },
            ],
            {
                cancelable: true,
            }
        );
    }

    async function loadTransactions() {
        const dataKey = `@gofinances:transactions_user`
        const response = await AsyncStorage.getItem(dataKey)
        const transactions = response ? JSON.parse(response) : []

        let entriesTotal = 0;
        let spentTotal = 0;

        const transactionsFormatted: DataListProps[] = transactions
            .map((item: DataListProps) => {

                if (item.type === 'positive') {
                    entriesTotal += Number(item.amount)
                } else {
                    spentTotal += Number(item.amount)
                }

                const amount = Number(item.amount)
                    .toLocaleString('pt-br', {
                        style: 'currency',
                        currency: 'BRL'
                    });

                const date = moment(new Date(item.date)).format("DD/MM/YYYY")

                return {
                    id: item.id,
                    name: item.name,
                    amount,
                    type: item.type,
                    category: item.category,
                    date,
                }
            })

        setTransaction(transactionsFormatted.slice(0).reverse());

        const lastTransactionEntries = getLastTransactionDate(transactions, 'positive')
        const lastTransactionSpent = getLastTransactionDate(transactions, 'negative')
        const totalInterval = lastTransactionSpent === 0
            ? 'Nao ha transacoes'
            : `01 a ${lastTransactionSpent}`

        const total = entriesTotal - spentTotal

        setHighLightData({
            entries: {
                amount: entriesTotal
                    .toLocaleString('pt-br', {
                        style: 'currency',
                        currency: 'BRL',
                    }),
                lastTransaction: lastTransactionEntries === 0
                    ? 'Nao ha transacoes'
                    : `Ultima entrada dia ${lastTransactionEntries}`,
            },
            spent: {
                amount: spentTotal
                    .toLocaleString('pt-br', {
                        style: 'currency',
                        currency: 'BRL'
                    }),
                lastTransaction: lastTransactionSpent === 0
                    ? 'Nao ha transacoes'
                    : `Ultima saida dia ${lastTransactionEntries}`,
            },
            total: {
                amount: total
                    .toLocaleString('pt-br', {
                        style: 'currency',
                        currency: 'BRL'
                    }),
                lastTransaction: totalInterval
            }
        });

        setIsLoading(false)

    }

    useEffect(() => {
        loadTransactions();
    }, [])

    useFocusEffect(useCallback(() => {
        loadTransactions();
    }, []));

    return (
        <Container>
            {
                isLoading ?
                    <LoadContainer>
                        <ActivityIndicator color={theme.colors.primary} size="large" />
                    </LoadContainer> :
                    <>
                        <ActivityIndicator />
                        <Header style={{ paddingTop: insets.top }}>
                            {/* <UserWrapper>
                        <UserInfo>
                            <Photo source={{ uri: user.photo }} />
                            <User>
                                <UserGreeting>Ola,</UserGreeting>
                                <UserName>{user.name}</UserName>
                            </User>
                        </UserInfo>

                        <LogoutButton onPress={signOut}>
                            <Icon name="power" />
                        </LogoutButton>
                    </UserWrapper> */}
                        </Header>

                        <HighlightCards>
                            <HighlightCard
                                type="up"
                                title='Entradas'
                                amount={highLightData?.entries?.amount}
                                lastTransaction={highLightData.entries.lastTransaction}
                            />
                            <HighlightCard
                                type="down"
                                title='Saidas'
                                amount={highLightData?.spent?.amount}
                                lastTransaction={highLightData.spent.lastTransaction}
                            />
                            <HighlightCard
                                type="total"
                                title='Total'
                                amount={highLightData.total.amount}
                                lastTransaction={highLightData.total.lastTransaction}
                            />
                        </HighlightCards>

                        <Transactions>
                            <Title>Extrato</Title>

                            <TransactionList
                                data={transaction}
                                keyExtractor={item => item.id}
                                renderItem={({ item }) => <TransactionCard key={item.id} data={item} deleteTransaction={deleteTransaction} />}
                                showsVerticalScrollIndicator={false}
                                ListEmptyComponent={() =>
                                    <EmptyList>Registre sua primeira transação</EmptyList>
                                }
                            />

                        </Transactions>

                    </>
            }
        </Container>
    )
}
