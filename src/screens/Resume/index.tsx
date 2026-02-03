import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from "@react-navigation/native";
import { addMonths, format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import React, { useCallback, useState } from "react";
import { ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VictoryPie } from "victory-native";

import { useTheme } from "styled-components";
import { useAuth } from "../../hooks/auth";

import { HistoryCard } from "../../components/HistoryCard";

import {
    ChartContainer,
    Container,
    Content,
    EmptyVictoryPie,
    Header,
    LoadContainer,
    Month,
    MonthSelect,
    MonthSelectButton,
    MonthSelectIcon,
    Title
} from './styles';

import { RFValue } from 'react-native-responsive-fontsize';
import { categories } from '../../utils/categories';

interface TransactionData {
    type: 'positive' | 'negative';
    name: string;
    amount: number;
    category: string;
    date: string;
}

interface CategoryData {
    key: string
    name: string;
    color: string;
    total: number;
    totalFormatted: string;
    percent: string;
}

export function Resume() {

    const insets = useSafeAreaInsets();

    const [isLoading, setIsLoading] = useState(true)
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [totalByCategories, setTotalByCategories] = useState<CategoryData[]>([])

    const { user } = useAuth()

    const theme = useTheme()

    function handleDateChange(action: 'next' | 'prev') {

        if (action === 'next') {
            const newDate = addMonths(selectedDate, 1)
            setSelectedDate(newDate)
        } else {
            const newDate = subMonths(selectedDate, 1)
            setSelectedDate(newDate)
        }
    }

    async function loadData() {
        setIsLoading(true)
        const dataKey = `@gofinances:transactions_user`
        const resopnse = await AsyncStorage.getItem(dataKey)
        const responseFormatted = resopnse ? JSON.parse(resopnse) : []

        const spent = responseFormatted
            .filter((spent: TransactionData) =>
                spent.type === 'negative' &&
                new Date(spent.date).getMonth() === selectedDate.getMonth() &&
                new Date(spent.date).getFullYear() === selectedDate.getFullYear()
            )

        const spentTotal = spent.reduce((acumulator: number, spent: TransactionData) => {
            return acumulator + Number(spent.amount);
        }, 0);

        const totalByCategory: CategoryData[] = [];

        categories.forEach(category => {
            let categorySum = 0;

            spent.forEach((spent: TransactionData) => {
                if (spent.category === category.key) {
                    categorySum += spent.amount
                }
            });

            if (categorySum > 0) {
                const totalFormatted = categorySum
                    .toLocaleString('pt-br', {
                        style: 'currency',
                        currency: 'BRL',
                    })

                const percent = `${(categorySum / spentTotal * 100).toFixed(0)}%`

                totalByCategory.push({
                    key: category.key,
                    name: category.name,
                    color: category.color,
                    total: categorySum,
                    totalFormatted,
                    percent,
                })
            }
        })

        setTotalByCategories(totalByCategory);
        setIsLoading(false)
    }

    useFocusEffect(useCallback(() => {
        loadData();
    }, [selectedDate]))

    return (
        <Container>
            <Header style={{paddingTop: insets.top}}>
                <Title>Resumo por categoria</Title>
            </Header>

            {
                isLoading ?
                    <LoadContainer>
                        <ActivityIndicator color={theme.colors.primary} size="large" />
                    </LoadContainer> :

                    <Content>
                        <MonthSelect>
                            <MonthSelectButton onPress={() => handleDateChange('prev')} >
                                <MonthSelectIcon name="chevron-left" />
                            </MonthSelectButton>

                            <Month>
                                {format(selectedDate, 'MMMM, yyyy', { locale: ptBR })}
                            </Month>

                            <MonthSelectButton onPress={() => handleDateChange('next')} >
                                <MonthSelectIcon name="chevron-right" />
                            </MonthSelectButton>
                        </MonthSelect>

                        <ChartContainer>
                            {totalByCategories.length <= 0
                                ? <EmptyVictoryPie>
                                    Nenhum registro nesse periodo
                                </EmptyVictoryPie>

                                : <VictoryPie
                                    data={totalByCategories}
                                    colorScale={totalByCategories.map(category => category.color)}
                                    style={{
                                        labels: {
                                            fontSize: RFValue(18),
                                            fontWeight: 'bold',
                                            fill: theme.colors.shape
                                        }
                                    }}
                                    labelRadius={50}
                                    x="percent"
                                    y="total"
                                />
                            }
                        </ChartContainer>

                        {
                            totalByCategories.map((item: any) => (
                                <HistoryCard
                                    key={item.key}
                                    title={item.name}
                                    amount={item.totalFormatted}
                                    color={item.color}
                                />
                            ))
                        }
                    </Content>
            }
        </Container>
    )
}